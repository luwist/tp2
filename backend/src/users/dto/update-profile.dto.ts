import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @Matches(/^[a-zA-Z0-9_.]{3,20}$/, {
    message: 'Username must be 3-20 characters: letters, numbers, "_" or "."',
  })
  username: string;

  @IsString()
  @MaxLength(200)
  bio: string;
}
