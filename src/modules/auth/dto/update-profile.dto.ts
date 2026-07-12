import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'jean.dupont',
    description: "Nom d'utilisateur unique",
  })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiPropertyOptional({
    example: 'Jean Dupont',
    description: 'Nom affiché',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    example: 'Développeur passionné par les jeux vidéo 🎮',
    description: 'Biographie (190 caractères maximum)',
    maxLength: 190,
  })
  @IsOptional()
  @IsString()
  @MaxLength(190)
  bio?: string;
}
