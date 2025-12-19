import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { FormsService } from './forms.service';
import { CreateFormDto } from './dto/create-form.dto';
import { UpdateFormDto } from './dto/update-form.dto';
import { CreateFormFieldDto } from './dto/create-form-field.dto';
import { CreateFormAssignmentDto } from './dto/create-form-assignment.dto';
import { SubmitFormDto } from './dto/submit-form.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('forms')
@UseGuards(JwtAuthGuard)
export class FormsController {
  constructor(private formsService: FormsService) {}

  // Form CRUD
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createForm(@Request() req, @Body() createDto: CreateFormDto) {
    return this.formsService.createForm(req.user.id, createDto);
  }

  @Get()
  getAllForms(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('isActive') isActive?: string,
    @Query('isTemplate') isTemplate?: string,
    @Query('createdById') createdById?: string,
  ) {
    return this.formsService.getAllForms(
      parseInt(page),
      parseInt(limit),
      {
        isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
        isTemplate: isTemplate === 'true' ? true : isTemplate === 'false' ? false : undefined,
        createdById,
      },
    );
  }

  @Get('templates')
  getTemplates(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.formsService.getAllForms(parseInt(page), parseInt(limit), {
      isTemplate: true,
    });
  }

  @Get('assigned')
  getAssignedForms(
    @Request() req,
    @Query('includeCompleted') includeCompleted: string = 'false',
  ) {
    return this.formsService.getAssignedForms(
      req.user.id,
      includeCompleted === 'true',
    );
  }

  @Get(':id')
  getFormById(
    @Param('id') id: string,
    @Query('includeSubmissions') includeSubmissions: string = 'false',
  ) {
    return this.formsService.getFormById(id, includeSubmissions === 'true');
  }

  @Put(':id')
  updateForm(@Param('id') id: string, @Request() req, @Body() updateDto: UpdateFormDto) {
    return this.formsService.updateForm(id, req.user.id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  deleteForm(@Param('id') id: string, @Request() req) {
    return this.formsService.deleteForm(id, req.user.id);
  }

  // Form Fields
  @Post(':id/fields')
  @HttpCode(HttpStatus.CREATED)
  addFieldToForm(@Param('id') id: string, @Body() fieldDto: CreateFormFieldDto) {
    return this.formsService.addFieldToForm(id, fieldDto);
  }

  @Put('fields/:fieldId')
  updateFormField(@Param('fieldId') fieldId: string, @Body() fieldDto: Partial<CreateFormFieldDto>) {
    return this.formsService.updateFormField(fieldId, fieldDto);
  }

  @Delete('fields/:fieldId')
  @HttpCode(HttpStatus.OK)
  deleteFormField(@Param('fieldId') fieldId: string) {
    return this.formsService.deleteFormField(fieldId);
  }

  // Form Assignments
  @Post('assign')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUBADMIN')
  assignForm(@Request() req, @Body() assignmentDto: CreateFormAssignmentDto) {
    return this.formsService.assignForm(req.user.id, assignmentDto);
  }

  // Form Submissions
  @Post('submit')
  @HttpCode(HttpStatus.CREATED)
  submitForm(@Request() req, @Body() submitDto: SubmitFormDto) {
    return this.formsService.submitForm(req.user.id, submitDto);
  }

  @Get(':id/submissions')
  getFormSubmissions(
    @Param('id') id: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('userId') userId?: string,
    @Query('status') status?: string,
  ) {
    return this.formsService.getFormSubmissions(
      id,
      parseInt(page),
      parseInt(limit),
      { userId, status },
    );
  }

  @Get(':id/submissions/export')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUBADMIN')
  async exportSubmissions(
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const csv = await this.formsService.exportSubmissionsToCSV(id);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="form-${id}-submissions.csv"`);
    res.send(csv);
  }

  // User's own submissions
  @Get('submissions/my')
  getMySubmissions(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('formId') formId?: string,
  ) {
    return this.formsService.getFormSubmissions(
      formId || '',
      parseInt(page),
      parseInt(limit),
      { userId: req.user.id },
    );
  }
}
