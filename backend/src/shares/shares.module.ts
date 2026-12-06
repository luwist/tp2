import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SharesController } from './shares.controller.js';
import { SharesRepository } from './shares.repository.js';
import { SharesService } from './shares.service.js';
import { Share, ShareSchema } from './entities/share.entity.js';
import { UsersModule } from '../users/users.module.js';
import { PostsModule } from '../posts/posts.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Share.name, schema: ShareSchema }]),
    forwardRef(() => UsersModule),
    forwardRef(() => PostsModule),
  ],
  controllers: [SharesController],
  providers: [SharesService, SharesRepository],
  exports: [SharesRepository],
})
export class SharesModule {}
