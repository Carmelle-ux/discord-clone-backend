import { Command, CommandRunner } from 'nest-commander';
import { SeedersService } from '../services/seeders.service';

@Command({ name: 'seed', description: 'Run database seeders' })
export class SeederCommand extends CommandRunner {
  constructor(private readonly seederService: SeedersService) {
    super();
  }

  async run() {
    await this.seederService.runSeeders();
  }
}
