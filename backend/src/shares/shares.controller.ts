import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth/auth.guard.js';
import { SharesService } from './shares.service.js';
import { CreateShareDto } from './dto/create-share.dto.js';

@Controller('shares')
@UseGuards(AuthGuard)
export class SharesController {
  constructor(private readonly sharesService: SharesService) {}

  @Get('received')
  getReceived(@Req() req: any) {
    return this.sharesService.getReceived(req.user.username);
  }

  @Post()
  share(@Body() dto: CreateShareDto, @Req() req: any) {
    return this.sharesService.share(dto.postId, dto, req.user.username);
  }
}
