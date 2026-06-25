import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRailwayIntegrationDto {
  @ApiProperty({ example: 'railway_api_token' })
  @IsString()
  @IsNotEmpty()
  apiToken: string;
}

export class RailwayProjectActionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  projectId: string;
}

export class RailwayServiceActionDto extends RailwayProjectActionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serviceId: string;
}

export class UpdateRailwayVariablesDto extends RailwayServiceActionDto {
  @ApiProperty({ type: 'object', additionalProperties: { type: 'string' } })
  @IsObject()
  variables: Record<string, string>;
}
