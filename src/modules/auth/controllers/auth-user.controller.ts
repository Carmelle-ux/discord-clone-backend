import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { Session, AllowAnonymous } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { AuthUserService } from '../services/auth-user.service';
import { UpdatePasswordDto } from '../dto/update-password.dto';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';

@ApiTags('Auth (Better Auth)')
@Controller('users')
export class AuthUserController {
  constructor(private readonly authUserService: AuthUserService) {}

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: "Récupérer le profil de l'utilisateur connecté" })
  @ApiResponse({ status: 200, description: 'Profil utilisateur' })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  getProfile(@Session() session: UserSession) {
    return this.authUserService.getProfile(session.user.id);
  }

  @Patch('me/password')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Modifier le mot de passe' })
  @ApiResponse({ status: 200, description: 'Mot de passe modifié avec succès' })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  @ApiResponse({
    status: 422,
    description: 'Mot de passe actuel incorrect ou confirmation invalide',
  })
  updatePassword(
    @Session() session: UserSession,
    @Body() dto: UpdatePasswordDto,
  ) {
    return this.authUserService.updatePassword(session.user.id, dto);
  }

  @Patch('me/profile')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Modifier le profil (username, name, bio)' })
  @ApiResponse({ status: 200, description: 'Profil modifié avec succès' })
  @ApiResponse({ status: 404, description: 'Utilisateur non trouvé' })
  updateProfile(
    @Session() session: UserSession,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.authUserService.updateProfile(session.user.id, dto);
  }

  @Post('forgot-password')
  @AllowAnonymous()
  @ApiOperation({
    summary: 'Demander un lien de réinitialisation de mot de passe',
  })
  @ApiResponse({
    status: 200,
    description:
      'Email envoyé si le compte existe (réponse neutre pour la sécurité)',
  })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authUserService.forgotPassword(dto);
  }

  @Post('reset-password')
  @AllowAnonymous()
  @ApiOperation({ summary: 'Réinitialiser le mot de passe via un token' })
  @ApiResponse({
    status: 200,
    description: 'Mot de passe réinitialisé avec succès',
  })
  @ApiResponse({
    status: 400,
    description: 'Token invalide, déjà utilisé, ou expiré',
  })
  @ApiResponse({
    status: 422,
    description: 'Les mots de passe ne correspondent pas',
  })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authUserService.resetPassword(dto);
  }
}
