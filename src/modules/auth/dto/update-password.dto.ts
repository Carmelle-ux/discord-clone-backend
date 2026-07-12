import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePasswordDto {
  @ApiProperty({
    example: 'motDePasseActuel123',
    description: 'Mot de passe actuel',
  })
  @IsString()
  current_password: string;

  @ApiProperty({
    example: 'nouveauMotDePasse456',
    description: 'Nouveau mot de passe (8 caractères minimum)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  new_password: string;

  @ApiProperty({
    example: 'nouveauMotDePasse456',
    description: 'Confirmation du nouveau mot de passe',
  })
  @IsString()
  confirm_password: string;
}
