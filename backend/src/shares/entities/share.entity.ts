import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema()
export class Share {
  @Prop({ type: Types.ObjectId, ref: 'Post', required: true })
  post: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  from: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  to: Types.ObjectId;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export type ShareDocument = HydratedDocument<Share>;
export const ShareSchema = SchemaFactory.createForClass(Share);

ShareSchema.index({ to: 1, createdAt: -1 });
ShareSchema.index({ post: 1, from: 1, to: 1 }, { unique: true });
