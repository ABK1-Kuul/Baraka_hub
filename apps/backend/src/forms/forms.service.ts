import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FieldType } from '@prisma/client';
import { CreateFormDto } from './dto/create-form.dto';
import { UpdateFormDto } from './dto/update-form.dto';
import { CreateFormFieldDto } from './dto/create-form-field.dto';
import { CreateFormAssignmentDto } from './dto/create-form-assignment.dto';
import { SubmitFormDto } from './dto/submit-form.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class FormsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  /**
   * Create a new form
   */
  async createForm(userId: string, createDto: CreateFormDto) {
    // Create form
    const form = await this.prisma.form.create({
      data: {
        title: createDto.title,
        description: createDto.description,
        isTemplate: createDto.isTemplate || false,
        metadata: createDto.metadata || {},
        createdById: userId,
      },
    });

    // Create fields if provided
    if (createDto.fields && createDto.fields.length > 0) {
      await this.createFormFields(form.id, createDto.fields);
    }

    // Audit log
    await this.auditService.log(
      'form_created',
      'Form',
      form.id,
      userId,
      { title: form.title },
    );

    return this.getFormById(form.id);
  }

  /**
   * Get form by ID
   */
  async getFormById(formId: string, includeSubmissions: boolean = false) {
    const form = await this.prisma.form.findUnique({
      where: { id: formId },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        fields: {
          orderBy: { order: 'asc' },
        },
        assignments: {
          include: {
            mosque: true,
          },
        },
        ...(includeSubmissions && {
          submissions: {
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        }),
      },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    return form;
  }

  /**
   * Get all forms
   */
  async getAllForms(
    page: number = 1,
    limit: number = 20,
    filters?: { isActive?: boolean; isTemplate?: boolean; createdById?: string },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters?.isTemplate !== undefined) {
      where.isTemplate = filters.isTemplate;
    }

    if (filters?.createdById) {
      where.createdById = filters.createdById;
    }

    const [forms, total] = await Promise.all([
      this.prisma.form.findMany({
        where,
        skip,
        take: limit,
        include: {
          creator: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          _count: {
            select: {
              fields: true,
              submissions: true,
              assignments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.form.count({ where }),
    ]);

    return {
      data: forms,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Update form
   */
  async updateForm(formId: string, userId: string, updateDto: UpdateFormDto) {
    const form = await this.prisma.form.findUnique({
      where: { id: formId },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    // Check permissions (admin or creator)
    // This will be enhanced with RBAC later
    if (form.createdById !== userId) {
      // Check if user is admin
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (user?.role.name !== 'ADMIN') {
        throw new ForbiddenException('Not authorized to update this form');
      }
    }

    // If updating fields, create new version
    if (updateDto.fields) {
      // Increment version
      const newVersion = form.version + 1;

      // Update form
      const updatedForm = await this.prisma.form.update({
        where: { id: formId },
        data: {
          title: updateDto.title,
          description: updateDto.description,
          isActive: updateDto.isActive,
          isTemplate: updateDto.isTemplate,
          metadata: updateDto.metadata,
          version: newVersion,
        },
      });

      // Delete old fields and create new ones
      await this.prisma.formField.deleteMany({
        where: { formId },
      });

      await this.createFormFields(formId, updateDto.fields);

      // Audit log
      await this.auditService.log(
        'form_updated',
        'Form',
        formId,
        userId,
        { version: newVersion },
      );

      return this.getFormById(formId);
    }

    // Simple update without fields
    const updatedForm = await this.prisma.form.update({
      where: { id: formId },
      data: {
        title: updateDto.title,
        description: updateDto.description,
        isActive: updateDto.isActive,
        isTemplate: updateDto.isTemplate,
        metadata: updateDto.metadata,
      },
    });

    // Audit log
    await this.auditService.log(
      'form_updated',
      'Form',
      formId,
      userId,
      {},
    );

    return this.getFormById(formId);
  }

  /**
   * Delete form
   */
  async deleteForm(formId: string, userId: string) {
    const form = await this.prisma.form.findUnique({
      where: { id: formId },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    // Check permissions
    if (form.createdById !== userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (user?.role.name !== 'ADMIN') {
        throw new ForbiddenException('Not authorized to delete this form');
      }
    }

    await this.prisma.form.delete({
      where: { id: formId },
    });

    // Audit log
    await this.auditService.log(
      'form_deleted',
      'Form',
      formId,
      userId,
      {},
    );

    return { message: 'Form deleted successfully' };
  }

  /**
   * Create form fields
   */
  private async createFormFields(formId: string, fields: CreateFormFieldDto[]) {
    const formFields = fields.map((field, index) => ({
      formId,
      type: field.type,
      label: field.label,
      name: field.name,
      placeholder: field.placeholder,
      required: field.required || false,
      order: field.order !== undefined ? field.order : index,
      validation: field.validation || {},
      options: field.options || null,
      conditionalLogic: field.conditionalLogic || null,
      metadata: field.metadata || {},
    }));

    return this.prisma.formField.createMany({
      data: formFields,
    });
  }

  /**
   * Add field to form
   */
  async addFieldToForm(formId: string, fieldDto: CreateFormFieldDto) {
    const form = await this.prisma.form.findUnique({
      where: { id: formId },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    // Get max order
    const maxOrderField = await this.prisma.formField.findFirst({
      where: { formId },
      orderBy: { order: 'desc' },
    });

    const order = maxOrderField ? maxOrderField.order + 1 : 0;

    return this.prisma.formField.create({
      data: {
        formId,
        type: fieldDto.type,
        label: fieldDto.label,
        name: fieldDto.name,
        placeholder: fieldDto.placeholder,
        required: fieldDto.required || false,
        order: fieldDto.order !== undefined ? fieldDto.order : order,
        validation: fieldDto.validation || {},
        options: fieldDto.options || null,
        conditionalLogic: fieldDto.conditionalLogic || null,
        metadata: fieldDto.metadata || {},
      },
    });
  }

  /**
   * Update form field
   */
  async updateFormField(fieldId: string, fieldDto: Partial<CreateFormFieldDto>) {
    const field = await this.prisma.formField.findUnique({
      where: { id: fieldId },
    });

    if (!field) {
      throw new NotFoundException('Form field not found');
    }

    return this.prisma.formField.update({
      where: { id: fieldId },
      data: {
        ...(fieldDto.type && { type: fieldDto.type }),
        ...(fieldDto.label && { label: fieldDto.label }),
        ...(fieldDto.name && { name: fieldDto.name }),
        ...(fieldDto.placeholder !== undefined && { placeholder: fieldDto.placeholder }),
        ...(fieldDto.required !== undefined && { required: fieldDto.required }),
        ...(fieldDto.order !== undefined && { order: fieldDto.order }),
        ...(fieldDto.validation !== undefined && { validation: fieldDto.validation }),
        ...(fieldDto.options !== undefined && { options: fieldDto.options }),
        ...(fieldDto.conditionalLogic !== undefined && { conditionalLogic: fieldDto.conditionalLogic }),
        ...(fieldDto.metadata !== undefined && { metadata: fieldDto.metadata }),
      },
    });
  }

  /**
   * Delete form field
   */
  async deleteFormField(fieldId: string) {
    const field = await this.prisma.formField.findUnique({
      where: { id: fieldId },
    });

    if (!field) {
      throw new NotFoundException('Form field not found');
    }

    await this.prisma.formField.delete({
      where: { id: fieldId },
    });

    return { message: 'Field deleted successfully' };
  }

  /**
   * Assign form to users/mosques
   */
  async assignForm(userId: string, assignmentDto: CreateFormAssignmentDto) {
    const form = await this.prisma.form.findUnique({
      where: { id: assignmentDto.formId },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    const assignments = [];

    // Single user assignment
    if (assignmentDto.userId) {
      const assignment = await this.prisma.formAssignment.create({
        data: {
          formId: assignmentDto.formId,
          userId: assignmentDto.userId,
          dueDate: assignmentDto.dueDate ? new Date(assignmentDto.dueDate) : null,
          isActive: assignmentDto.isActive !== undefined ? assignmentDto.isActive : true,
        },
      });
      assignments.push(assignment);
    }

    // Bulk user assignments
    if (assignmentDto.userIds && assignmentDto.userIds.length > 0) {
      const bulkAssignments = assignmentDto.userIds.map((uid) => ({
        formId: assignmentDto.formId,
        userId: uid,
        dueDate: assignmentDto.dueDate ? new Date(assignmentDto.dueDate) : null,
        isActive: assignmentDto.isActive !== undefined ? assignmentDto.isActive : true,
      }));

      const created = await this.prisma.formAssignment.createMany({
        data: bulkAssignments,
      });
      assignments.push(...bulkAssignments.map((a, i) => ({ ...a, id: `bulk-${i}` })));
    }

    // Mosque assignment
    if (assignmentDto.mosqueId) {
      const assignment = await this.prisma.formAssignment.create({
        data: {
          formId: assignmentDto.formId,
          mosqueId: assignmentDto.mosqueId,
          dueDate: assignmentDto.dueDate ? new Date(assignmentDto.dueDate) : null,
          isActive: assignmentDto.isActive !== undefined ? assignmentDto.isActive : true,
        },
      });
      assignments.push(assignment);
    }

    // Bulk mosque assignments
    if (assignmentDto.mosqueIds && assignmentDto.mosqueIds.length > 0) {
      const bulkAssignments = assignmentDto.mosqueIds.map((mid) => ({
        formId: assignmentDto.formId,
        mosqueId: mid,
        dueDate: assignmentDto.dueDate ? new Date(assignmentDto.dueDate) : null,
        isActive: assignmentDto.isActive !== undefined ? assignmentDto.isActive : true,
      }));

      await this.prisma.formAssignment.createMany({
        data: bulkAssignments,
      });
      assignments.push(...bulkAssignments.map((a, i) => ({ ...a, id: `bulk-${i}` })));
    }

    // Audit log
    await this.auditService.log(
      'form_assigned',
      'FormAssignment',
      assignmentDto.formId,
      userId,
      { assignmentsCount: assignments.length },
    );

    return { assignments, count: assignments.length };
  }

  /**
   * Get assigned forms for user
   */
  async getAssignedForms(userId: string, includeCompleted: boolean = false) {
    const where: any = {
      OR: [
        { userId },
        {
          mosque: {
            assignments: {
              some: { userId },
            },
          },
        },
      ],
      isActive: true,
    };

    if (!includeCompleted) {
      // Filter out completed submissions - this would need a subquery
      // For now, return all active assignments
    }

    const assignments = await this.prisma.formAssignment.findMany({
      where,
      include: {
        form: {
          include: {
            fields: {
              orderBy: { order: 'asc' },
            },
            creator: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        mosque: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return assignments;
  }

  /**
   * Submit form
   */
  async submitForm(userId: string, submitDto: SubmitFormDto) {
    const form = await this.prisma.form.findUnique({
      where: { id: submitDto.formId },
      include: { fields: true },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    if (!form.isActive) {
      throw new BadRequestException('Form is not active');
    }

    // Validate assignment if provided
    if (submitDto.assignmentId) {
      const assignment = await this.prisma.formAssignment.findUnique({
        where: { id: submitDto.assignmentId },
      });

      if (!assignment || !assignment.isActive) {
        throw new BadRequestException('Form assignment not found or inactive');
      }

      if (assignment.userId && assignment.userId !== userId) {
        throw new ForbiddenException('Not authorized to submit this form');
      }
    }

    // Validate form data against fields
    this.validateFormData(submitDto.data, form.fields);

    // Create submission
    const submission = await this.prisma.formSubmission.create({
      data: {
        formId: submitDto.formId,
        assignmentId: submitDto.assignmentId,
        userId,
        data: submitDto.data,
        status: 'submitted',
        isOffline: submitDto.isOffline || false,
        syncedAt: submitDto.isOffline ? null : new Date(),
        metadata: submitDto.metadata || {},
      },
    });

    // Audit log
    await this.auditService.log(
      'form_submitted',
      'FormSubmission',
      submission.id,
      userId,
      { formId: submitDto.formId },
    );

    return submission;
  }

  /**
   * Validate form data against field definitions
   */
  private validateFormData(data: Record<string, any>, fields: any[]) {
    for (const field of fields) {
      const value = data[field.name];

      // Check required fields
      if (field.required && (value === undefined || value === null || value === '')) {
        throw new BadRequestException(`Field ${field.label} is required`);
      }

      // Type-specific validation
      if (value !== undefined && value !== null && value !== '') {
        switch (field.type) {
          case 'NUMBER':
            if (isNaN(Number(value))) {
              throw new BadRequestException(`Field ${field.label} must be a number`);
            }
            break;

          case 'DATE':
            if (isNaN(Date.parse(value))) {
              throw new BadRequestException(`Field ${field.label} must be a valid date`);
            }
            break;

          case 'SELECT':
          case 'RADIO':
            if (field.options && !field.options.some((opt: any) => opt.value === value)) {
              throw new BadRequestException(`Field ${field.label} has invalid option`);
            }
            break;

          case 'CHECKBOX':
            if (!Array.isArray(value)) {
              throw new BadRequestException(`Field ${field.label} must be an array`);
            }
            break;
        }

        // Custom validation rules
        if (field.validation) {
          const validation = field.validation as any;

          if (validation.minLength && value.length < validation.minLength) {
            throw new BadRequestException(
              `Field ${field.label} must be at least ${validation.minLength} characters`,
            );
          }

          if (validation.maxLength && value.length > validation.maxLength) {
            throw new BadRequestException(
              `Field ${field.label} must be at most ${validation.maxLength} characters`,
            );
          }

          if (validation.min !== undefined && Number(value) < validation.min) {
            throw new BadRequestException(
              `Field ${field.label} must be at least ${validation.min}`,
            );
          }

          if (validation.max !== undefined && Number(value) > validation.max) {
            throw new BadRequestException(
              `Field ${field.label} must be at most ${validation.max}`,
            );
          }

          if (validation.pattern) {
            const regex = new RegExp(validation.pattern);
            if (!regex.test(value)) {
              throw new BadRequestException(
                `Field ${field.label} does not match required pattern`,
              );
            }
          }
        }
      }
    }
  }

  /**
   * Get form submissions
   */
  async getFormSubmissions(
    formId: string,
    page: number = 1,
    limit: number = 20,
    filters?: { userId?: string; status?: string },
  ) {
    const skip = (page - 1) * limit;
    const where: any = { formId };

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const [submissions, total] = await Promise.all([
      this.prisma.formSubmission.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          assignment: {
            include: {
              mosque: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.formSubmission.count({ where }),
    ]);

    return {
      data: submissions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Export form submissions as CSV
   */
  async exportSubmissionsToCSV(formId: string): Promise<string> {
    const form = await this.prisma.form.findUnique({
      where: { id: formId },
      include: { fields: true },
    });

    if (!form) {
      throw new NotFoundException('Form not found');
    }

    const submissions = await this.prisma.formSubmission.findMany({
      where: { formId, status: 'submitted' },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Build CSV header
    const headers = [
      'Submission ID',
      'User Email',
      'User Name',
      'Submitted At',
      ...form.fields.map((f) => f.label),
    ];

    // Build CSV rows
    const rows = submissions.map((submission) => {
      const data = submission.data as Record<string, any>;
      return [
        submission.id,
        submission.user.email,
        `${submission.user.firstName || ''} ${submission.user.lastName || ''}`.trim(),
        submission.createdAt.toISOString(),
        ...form.fields.map((field) => {
          const value = data[field.name];
          if (Array.isArray(value)) {
            return value.join('; ');
          }
          return value || '';
        }),
      ];
    });

    // Convert to CSV format
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    return csvContent;
  }
}
