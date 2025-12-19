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
} from '@nestjs/common';
import { CommunityService } from './community.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ReportPostDto } from './dto/report-post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('community')
export class CommunityController {
  constructor(private communityService: CommunityService) {}

  // Posts
  @Post('posts')
  @UseGuards(JwtAuthGuard)
  createPost(@Request() req, @Body() createDto: CreatePostDto) {
    return this.communityService.createPost(req.user.id, createDto);
  }

  @Get('posts')
  getAllPosts(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('isPublished') isPublished?: string,
    @Query('authorId') authorId?: string,
    @Query('search') search?: string,
  ) {
    return this.communityService.getAllPosts(parseInt(page), parseInt(limit), {
      isPublished: isPublished === 'true' ? true : isPublished === 'false' ? false : true, // Default to published
      authorId,
      search,
    });
  }

  @Get('posts/my')
  @UseGuards(JwtAuthGuard)
  getMyPosts(
    @Request() req,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.communityService.getAllPosts(parseInt(page), parseInt(limit), {
      authorId: req.user.id,
      isPublished: undefined, // Get all posts (published and unpublished) for the user
    });
  }

  @Get('posts/:id')
  getPostById(@Param('id') id: string) {
    return this.communityService.getPostById(id);
  }

  @Put('posts/:id')
  @UseGuards(JwtAuthGuard)
  updatePost(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: Partial<CreatePostDto>,
  ) {
    return this.communityService.updatePost(id, req.user.id, updateDto);
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard)
  deletePost(@Param('id') id: string, @Request() req) {
    return this.communityService.deletePost(id, req.user.id);
  }

  @Post('posts/:id/pin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  togglePinPost(@Param('id') id: string, @Request() req) {
    return this.communityService.togglePinPost(id, req.user.id);
  }

  // Comments
  @Post('comments')
  @UseGuards(JwtAuthGuard)
  createComment(@Request() req, @Body() createDto: CreateCommentDto) {
    return this.communityService.createComment(req.user.id, createDto);
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  deleteComment(@Param('id') id: string, @Request() req) {
    return this.communityService.deleteComment(id, req.user.id);
  }

  // Reports
  @Post('posts/:id/report')
  @UseGuards(JwtAuthGuard)
  reportPost(
    @Param('id') id: string,
    @Request() req,
    @Body() reportDto: ReportPostDto,
  ) {
    return this.communityService.reportPost(id, req.user.id, reportDto);
  }

  @Post('comments/:id/report')
  @UseGuards(JwtAuthGuard)
  reportComment(
    @Param('id') id: string,
    @Request() req,
    @Body() reportDto: ReportPostDto,
  ) {
    return this.communityService.reportComment(id, req.user.id, reportDto);
  }

  @Get('reports')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getReports(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
    @Query('status') status?: string,
    @Query('type') type?: 'post' | 'comment',
  ) {
    return this.communityService.getReports(parseInt(page), parseInt(limit), {
      status,
      type,
    });
  }

  @Put('reports/:type/:id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  reviewReport(
    @Param('type') type: 'post' | 'comment',
    @Param('id') id: string,
    @Request() req,
    @Body() body: { status: 'approved' | 'rejected' },
  ) {
    return this.communityService.reviewReport(id, type, body.status, req.user.id);
  }
}
