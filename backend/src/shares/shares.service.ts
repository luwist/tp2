import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isValidObjectId, Types } from 'mongoose';
import { SharesRepository } from './shares.repository.js';
import { PostsRepository } from '../posts/posts.repository.js';
import { UsersRepository } from '../users/users.repository.js';
import { CreateShareDto } from './dto/create-share.dto.js';

@Injectable()
export class SharesService {
  constructor(
    private readonly sharesRepository: SharesRepository,
    private readonly postsRepository: PostsRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  async share(postId: string, dto: CreateShareDto, username: string) {
    const from = await this.usersRepository.findByEmailOrUsername(username);

    if (!from) {
      throw new NotFoundException('User not found');
    }

    if (!isValidObjectId(postId)) {
      throw new BadRequestException('Invalid post id');
    }

    const post = await this.postsRepository.findById(
      new Types.ObjectId(postId),
    );

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const target = await this.usersRepository.findByEmailOrUsername(
      dto.toUsername,
    );

    if (!target) {
      throw new NotFoundException('Target user not found');
    }

    if (String(target._id) === String(from._id)) {
      throw new BadRequestException(
        'No podés compartir una publicación con vos mismo',
      );
    }

    const postObjectId = new Types.ObjectId(postId);
    const fromObjectId = new Types.ObjectId(from._id);
    const toObjectId = new Types.ObjectId(target._id);

    const existing = await this.sharesRepository.findExisting(
      postObjectId,
      fromObjectId,
      toObjectId,
    );

    if (existing) {
      throw new ConflictException(
        'Ya compartiste esta publicación con este usuario',
      );
    }

    return this.sharesRepository.create({
      post: postObjectId,
      from: fromObjectId,
      to: toObjectId,
    });
  }

  async getReceived(username: string) {
    const user = await this.usersRepository.findByEmailOrUsername(username);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const me = new Types.ObjectId(user._id);
    const shares = await this.sharesRepository.findByRecipient(me);

    return shares
      .filter((share: any) => share.post && share.post.isActive !== false)
      .map(({ post, from, ...rest }: any) => {
        const { likes = [], savedBy = [], ...postRest } = post;

        return {
          ...rest,
          from,
          post: {
            ...postRest,
            likesCount: likes.length,
            likedByMe: likes.some((id: any) => id.equals(me)),
            savedByMe: savedBy.some((id: any) => id.equals(me)),
          },
        };
      });
  }
}
