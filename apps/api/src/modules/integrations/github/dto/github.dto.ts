import { IsString, IsOptional, IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum GithubTokenType {
  OAUTH = 'oauth',
  PAT = 'pat',
}

export class CreateGithubIntegrationDto {
  @ApiProperty({ example: 'ghp_xxxxxxxxxxxx' })
  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @ApiProperty({ enum: GithubTokenType, default: GithubTokenType.OAUTH })
  @IsEnum(GithubTokenType)
  @IsOptional()
  tokenType?: GithubTokenType;
}

export class GithubRepoActionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  owner: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  repo: string;
}

export class CreatePullRequestDto extends GithubRepoActionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  head: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  base: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  body?: string;
}

export class CreateIssueDto extends GithubRepoActionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  body?: string;

  @ApiProperty({ type: [String] })
  @IsOptional()
  labels?: string[];
}
