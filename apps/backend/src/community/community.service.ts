import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ReportPostDto } from './dto/report-post.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class CommunityService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  /**
   * Create a post
   */
  async createPost(userId: string, createDto: CreatePostDto) {
    const post = await this.prisma.post.create({
      data: {
        title: createDto.title,
        content: createDto.content,
        authorId: userId,
        isPublished: createDto.isPublished || false,
        metadata: createDto.metadata || {},
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    // Audit log
    await this.auditService.log(
      'post_created',
      'Post',
      post.id,
      userId,
      { title: post.title },
    );

    return post;
  }

  /**
   * Get all posts
   */
  async getAllPosts(
    page: number = 1,
    limit: number = 20,
    filters?: { isPublished?: boolean; authorId?: string; search?: string },
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.isPublished !== undefined) {
      where.isPublished = filters.isPublished;
    }

    if (filters?.authorId) {
      where.authorId = filters.authorId;
    }

    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { content: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
        orderBy: [
          { isPinned: 'desc' },
          { createdAt: 'desc' },
        ],
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      data: posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get post by ID
   */
  async getPostById(postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        comments: {
          where: { isDeleted: false },
          include: {
            author: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
            replies: {
              where: { isDeleted: false },
              include: {
                author: {
                  select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Increment view count
    await this.prisma.post.update({
      where: { id: postId },
      data: { viewCount: { increment: 1 } },
    });

    return post;
  }

  /**
   * Update post
   */
  async updatePost(postId: string, userId: string, updateDto: Partial<CreatePostDto>) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Check permissions
    if (post.authorId !== userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (user?.role.name !== 'ADMIN') {
        throw new ForbiddenException('Not authorized to update this post');
      }
    }

    const updatedPost = await this.prisma.post.update({
      where: { id: postId },
      data: {
        ...(updateDto.title && { title: updateDto.title }),
        ...(updateDto.content && { content: updateDto.content }),
        ...(updateDto.isPublished !== undefined && { isPublished: updateDto.isPublished }),
        ...(updateDto.metadata && { metadata: updateDto.metadata }),
      },
    });

    // Audit log
    await this.auditService.log(
      'post_updated',
      'Post',
      postId,
      userId,
      {},
    );

    return updatedPost;
  }

  /**
   * Delete post
   */
  async deletePost(postId: string, userId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Check permissions
    if (post.authorId !== userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (user?.role.name !== 'ADMIN') {
        throw new ForbiddenException('Not authorized to delete this post');
      }
    }

    await this.prisma.post.delete({
      where: { id: postId },
    });

    // Audit log
    await this.auditService.log(
      'post_deleted',
      'Post',
      postId,
      userId,
      {},
    );

    return { message: 'Post deleted successfully' };
  }

  /**
   * Pin/unpin post
   */
  async togglePinPost(postId: string, userId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Only admin can pin
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (user?.role.name !== 'ADMIN') {
      throw new ForbiddenException('Only admins can pin posts');
    }

    return this.prisma.post.update({
      where: { id: postId },
      data: { isPinned: !post.isPinned },
    });
  }

  /**
   * Create comment
   */
  async createComment(userId: string, createDto: CreateCommentDto) {
    // Verify post exists
    const post = await this.prisma.post.findUnique({
      where: { id: createDto.postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const comment = await this.prisma.comment.create({
      data: {
        postId: createDto.postId,
        authorId: userId,
        content: createDto.content,
        parentId: createDto.parentId,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });

    // Note: Comment count is automatically maintained by Prisma relations
    // If you need to track it explicitly, add a commentCount field to the Post model

    return comment;
  }

  /**
   * Delete comment
   */
  async deleteComment(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Check permissions
    if (comment.authorId !== userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });

      if (user?.role.name !== 'ADMIN') {
        throw new ForbiddenException('Not authorized to delete this comment');
      }
    }

    // Soft delete
    await this.prisma.comment.update({
      where: { id: commentId },
      data: { isDeleted: true },
    });

    return { message: 'Comment deleted successfully' };
  }

  /**
   * Report post
   */
  async reportPost(postId: string, userId: string, reportDto: ReportPostDto) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const report = await this.prisma.postReport.create({
      data: {
        postId,
        reportedBy: userId,
        reason: reportDto.reason,
        description: reportDto.description,
        status: 'pending',
      },
    });

    // Increment report count
    await this.prisma.post.update({
      where: { id: postId },
      data: { reportCount: { increment: 1 } },
    });

    return report;
  }

  /**
   * Report comment
   */
  async reportComment(commentId: string, userId: string, reportDto: ReportPostDto) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const report = await this.prisma.commentReport.create({
      data: {
        commentId,
        reportedBy: userId,
        reason: reportDto.reason,
        description: reportDto.description,
        status: 'pending',
      },
    });

    // Increment report count
    await this.prisma.comment.update({
      where: { id: commentId },
      data: { reportCount: { increment: 1 } },
    });

    return report;
  }

  /**
   * Get reports (admin only)
   */
  async getReports(
    page: number = 1,
    limit: number = 20,
    filters?: { status?: string; type?: 'post' | 'comment' },
  ) {
    const skip = (page - 1) * limit;

    if (filters?.type === 'post') {
      const where: any = {};
      if (filters?.status) {
        where.status = filters.status;
      }

      const [reports, total] = await Promise.all([
        this.prisma.postReport.findMany({
          where,
          skip,
          take: limit,
          include: {
            post: {
              include: {
                author: {
                  select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.postReport.count({ where }),
      ]);

      return {
        data: reports,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } else {
      const where: any = {};
      if (filters?.status) {
        where.status = filters.status;
      }

      const [reports, total] = await Promise.all([
        this.prisma.commentReport.findMany({
          where,
          skip,
          take: limit,
          include: {
            comment: {
              include: {
                author: {
                  select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                  },
                },
                post: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.commentReport.count({ where }),
      ]);

      return {
        data: reports,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }
  }

  /**
   * Review report (admin only)
   */
  async reviewReport(
    reportId: string,
    type: 'post' | 'comment',
    status: 'approved' | 'rejected',
    adminId: string,
  ) {
    if (type === 'post') {
      const report = await this.prisma.postReport.findUnique({
        where: { id: reportId },
      });

      if (!report) {
        throw new NotFoundException('Report not found');
      }

      return this.prisma.postReport.update({
        where: { id: reportId },
        data: {
          status,
          reviewedBy: adminId,
          reviewedAt: new Date(),
        },
      });
    } else {
      const report = await this.prisma.commentReport.findUnique({
        where: { id: reportId },
      });

      if (!report) {
        throw new NotFoundException('Report not found');
      }

      return this.prisma.commentReport.update({
        where: { id: reportId },
        data: {
          status,
          reviewedBy: adminId,
          reviewedAt: new Date(),
        },
      });
    }
  }
}
