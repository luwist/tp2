import { Injectable } from '@nestjs/common';
import { User, UserDocument } from './entities/user.entity.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return await this.userModel
      .findOne({
        email: email.toLowerCase(),
      })
      .lean()
      .exec();
  }

  async findAll() {
    return await this.userModel
      .find()
      .select('_id firstName lastName avatarUrl role isActive')
      .exec();
  }

  async findDirectory(excludeId: string) {
    return await this.userModel
      .find({ isActive: true, _id: { $ne: excludeId } })
      .select('_id firstName lastName username avatarUrl')
      .sort({ firstName: 1 })
      .lean()
      .exec();
  }

  async findByEmailOrUsername(
    identifier: string,
  ): Promise<UserDocument | null> {
    return await this.userModel
      .findOne({
        $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
      })
      .select('-password')
      .lean()
      .exec();
  }

  async create(data: User): Promise<UserDocument> {
    return await this.userModel.create(data);
  }

  async setActive(id: string, isActive: boolean) {
    return await this.userModel
      .findByIdAndUpdate(id, { isActive }, { new: true })
      .select('_id firstName lastName avatarUrl role isActive')
      .exec();
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return await this.userModel.findOne({ username }).exec();
  }

  async updateProfile(id: string, data: Partial<User>) {
    return await this.userModel
      .findByIdAndUpdate(id, data, { new: true })
      .select('-password')
      .lean()
      .exec();
  }
}
