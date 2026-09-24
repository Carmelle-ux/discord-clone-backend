import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { hashCheck, hashPassword } from '../../../common/helpers';
import { UpdatePasswordDto } from '../dto/update-password.dto';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { UserStatusEnum } from '../../../common/enums/user-status.enum';

const FORGOT_PASSWORD_IDENTIFIER_PREFIX = 'discord-clone:forgot-password:';
const TOKEN_EXPIRY_MINUTES = 60;

@Injectable()
export class AuthUserService {
  private readonly logger = new Logger(AuthUserService.name);

  constructor(private prisma: PrismaService) {}

  async updateStatus(userId: string, status: UserStatusEnum) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    this.logger.log(`Statut de l'utilisateur ${userId} → ${status}`);

    return { message: 'Statut mis à jour avec succès', status };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        image: true,
        bio: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    return user;
  }

  async updatePassword(userId: string, dto: UpdatePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const account = await this.prisma.account.findFirst({
      where: { userId, providerId: 'credential' },
    });

    if (!account || !account.password) {
      throw new NotFoundException(
        'Compte introuvable ou mot de passe non défini',
      );
    }

    if (dto.new_password !== dto.confirm_password) {
      throw new UnprocessableEntityException(
        'Les mots de passe ne correspondent pas.',
      );
    }

    const isPasswordValid = await hashCheck(
      account.password,
      dto.current_password,
    );
    if (!isPasswordValid) {
      throw new UnprocessableEntityException(
        'Le mot de passe actuel est incorrect',
      );
    }

    const hashedPassword = await hashPassword(dto.new_password);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
      }),
      this.prisma.account.updateMany({
        where: { userId, providerId: 'credential' },
        data: { password: hashedPassword },
      }),
    ]);

    return { message: 'Mot de passe modifié avec succès' };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        username: dto.username ?? user.username,
        name: dto.name ?? user.name,
        bio: dto.bio ?? user.bio,
      },
    });

    return { message: 'Profil modifié avec succès' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      return {
        message:
          'Si cette adresse email correspond à un compte, vous recevrez un email de réinitialisation.',
      };
    }

    const identifier = `${FORGOT_PASSWORD_IDENTIFIER_PREFIX}${user.email}`;
    await this.prisma.verification.deleteMany({
      where: { identifier },
    });

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000);

    await this.prisma.verification.create({
      data: {
        id: crypto.randomUUID(),
        identifier,
        value: token,
        expiresAt,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

    // TODO: brancher un vrai service d'envoi d'email
    this.logger.log(`Lien de réinitialisation pour ${user.email}: ${resetUrl}`);

    return {
      message:
        'Si cette adresse email correspond à un compte, vous recevrez un email de réinitialisation.',
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    if (dto.new_password !== dto.confirm_password) {
      throw new UnprocessableEntityException(
        'Les mots de passe ne correspondent pas.',
      );
    }

    const verification = await this.prisma.verification.findFirst({
      where: {
        value: dto.token,
        identifier: {
          startsWith: FORGOT_PASSWORD_IDENTIFIER_PREFIX,
        },
      },
    });

    if (!verification) {
      throw new BadRequestException(
        'Ce lien de réinitialisation est invalide ou a déjà été utilisé.',
      );
    }

    if (verification.expiresAt < new Date()) {
      await this.prisma.verification.delete({
        where: { id: verification.id },
      });
      throw new BadRequestException(
        'Ce lien de réinitialisation a expiré. Veuillez effectuer une nouvelle demande.',
      );
    }

    const email = verification.identifier.replace(
      FORGOT_PASSWORD_IDENTIFIER_PREFIX,
      '',
    );

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé.');
    }

    const hashedPassword = await hashPassword(dto.new_password);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      }),
      this.prisma.account.updateMany({
        where: {
          userId: user.id,
          providerId: 'credential',
        },
        data: { password: hashedPassword },
      }),
      this.prisma.verification.delete({
        where: { id: verification.id },
      }),
    ]);

    return { message: 'Mot de passe réinitialisé avec succès.' };
  }
}
