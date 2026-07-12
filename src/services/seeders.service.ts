import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../modules/prisma/prisma.service';

@Injectable()
export class SeedersService {
  private readonly logger = new Logger(SeedersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async runSeeders() {
    this.logger.log('Démarrage des seeders...');

    // TODO: ajouter ici les seeders au fur et à mesure des besoins
    // (rôles par défaut, catégories de salons, etc.)

    this.logger.log('Seeders terminés.');
  }
}
