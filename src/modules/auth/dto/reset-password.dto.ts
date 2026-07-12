import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({
    example: 'a1b2c3d4e5f6...',
    description: 'Token de réinitialisation reçu par email',
  })
  @IsString()
  token: string;

  @ApiProperty({
    example: 'nouveauMotDePasse123',
    description: 'Nouveau mot de passe (8 caractères minimum)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  new_password: string;

  @ApiProperty({
    example: 'nouveauMotDePasse123',
    description: 'Confirmation du nouveau mot de passe',
  })
  @IsString()
  confirm_password: string;
}
