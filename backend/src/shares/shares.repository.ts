import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Share, ShareDocument } from './entities/share.entity.js';

const USER_FIELDS = 'firstName lastName username avatarUrl';

@Injectable()
export class SharesRepository {
  constructor(
    @InjectModel(Share.name)
    private readonly shareModel: Model<ShareDocument>,
  ) {}

  async create(data: {
    post: Types.ObjectId;
    from: Types.ObjectId;
    to: Types.ObjectId;
    createdAt?: Date;
  }) {
    const share = await this.shareModel.create({
      ...data,
      createdAt: data.createdAt ?? new Date(),
    });
    await share.populate('from', USER_FIELDS);

    return share.toObject();
  }

  async findExisting(
    post: Types.ObjectId,
    from: Types.ObjectId,
    to: Types.ObjectId,
  ) {
    return await this.shareModel
      .findOne({ post, from, to })
      .lean()
      .exec();
  }

  async findByRecipient(userId: Types.ObjectId) {
    return await this.shareModel
      .find({ to: userId })
      .sort({ createdAt: -1, _id: -1 })
      .populate({
        path: 'post',
        populate: { path: 'author', select: USER_FIELDS },
      })
      .populate('from', USER_FIELDS)
      .lean()
      .exec();
  }
}
