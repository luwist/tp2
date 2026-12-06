import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class CreateShareDto {
  @IsMongoId()
  postId: string;

  @IsString()
  @IsNotEmpty()
  toUsername: string;
}
