import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import { PostsRepository } from '../posts/posts.repository.js';
import { PasswordHasher } from '@nestjs/authentication';
import { StorageService } from '../common/storage/storage.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { EventsRepository } from '../stats/events.repository.js';
import { EventType } from '../stats/entities/stat-event.entity.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { Role } from '../common/enums/role.enum.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly postsRepository: PostsRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly storageService: StorageService,
    private readonly eventsRepository: EventsRepository,
  ) {}

  async findAll(username: string) {
    const user = await this.usersRepository.findByEmailOrUsername(username);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'admin') {
      throw new Error('NO');
    }

    return this.usersRepository.findAll();
  }

  async getDirectory(currentUsername: string) {
    const user = await this.usersRepository.findByEmailOrUsername(currentUsername);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.usersRepository.findDirectory(String(user._id));
  }

  async setActive(id: string, isActive: boolean) {
    const user = await this.usersRepository.setActive(id, isActive);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getProfile(username: string, viewerUsername?: string) {
    const user = await this.usersRepository.findByEmailOrUsername(username);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (viewerUsername) {
      const viewer = await this.usersRepository.findByEmailOrUsername(viewerUsername);

      if (viewer && !viewer._id.equals(user._id)) {
        await this.eventsRepository.record({
          type: EventType.ProfileVisit,
          user: viewer._id,
          targetUser: user._id,
        });
      }
    }

    const page = 1;
    const limit = 3;
    const [posts, totalPosts] = await Promise.all([
      this.postsRepository.findListPostByUserId(user._id, page, limit),
      this.postsRepository.countPostsByUserId(user._id),
    ]);

    const viewer = viewerUsername
      ? await this.usersRepository.findByEmailOrUsername(viewerUsername)
      : null;
    const viewerId = viewer?._id;

    const mappedPosts = posts.map(({ likes = [], savedBy = [], ...rest }: any) => ({
      ...rest,
      likesCount: likes.length,
      likedByMe: viewerId ? likes.some((id: any) => id.equals(viewerId)) : false,
      savedByMe: viewerId ? savedBy.some((id: any) => id.equals(viewerId)) : false,
    }));

    const totalPages = Math.max(1, Math.ceil(totalPosts / limit));

    return {
      ...user,
      posts: mappedPosts,
      postsPagination: {
        total_records: totalPosts,
        current_page: page,
        total_pages: totalPages,
        next_page: page < totalPages ? page + 1 : null,
        prev_page: null,
      },
    };
  }

  async create(
    dto: CreateUserDto,
    file: Express.Multer.File,
    username: string,
  ) {
    const requester = await this.usersRepository.findByEmailOrUsername(username);

    if (!requester || requester.role !== Role.Admin) {
      throw new ForbiddenException('Admin access required');
    }

    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const existingEmail = await this.usersRepository.findByEmailOrUsername(
      dto.email,
    );

    const existingUsername = await this.usersRepository.findByEmailOrUsername(
      dto.username,
    );

    if (existingEmail) {
      throw new ConflictException('Email is already in use');
    }

    if (existingUsername) {
      throw new ConflictException('Username is already in use');
    }

    const [avatarUrl, password] = await Promise.all([
      this.storageService.upload(file),
      this.passwordHasher.hash(dto.password),
    ]);

    const createdUser = await this.usersRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      username: dto.username,
      email: dto.email,
      password,
      birthDate: new Date(dto.birthDate),
      bio: dto.bio,
      avatarUrl,
      role: dto.role,
      isActive: true,
    });

    return {
      _id: createdUser._id,
      firstName: createdUser.firstName,
      lastName: createdUser.lastName,
      username: createdUser.username,
      email: createdUser.email,
      avatarUrl: createdUser.avatarUrl,
      role: createdUser.role,
      isActive: createdUser.isActive,
    };
  }

  async updateProfile(
    currentUsername: string,
    dto: UpdateProfileDto,
    file?: Express.Multer.File,
  ) {
    const user = await this.usersRepository.findByEmailOrUsername(currentUsername);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.username !== user.username) {
      const existingUsername = await this.usersRepository.findByEmailOrUsername(dto.username);
      if (existingUsername && String(existingUsername._id) !== String(user._id)) {
        throw new ConflictException('Username is already in use');
      }
    }

    const avatarUrl = file ? await this.storageService.upload(file) : user.avatarUrl;

    const updated = await this.usersRepository.updateProfile(String(user._id), {
      firstName: dto.firstName,
      lastName: dto.lastName,
      username: dto.username,
      bio: dto.bio,
      avatarUrl,
    } as any);

    return updated;
  }
}
