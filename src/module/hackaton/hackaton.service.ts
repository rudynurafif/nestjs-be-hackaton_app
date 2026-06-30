import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../lib/database/prisma.service';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { UpdateHackathonDto } from './dto/update-hackathon.dto';

@Injectable()
export class HackatonService {
  constructor(private readonly prisma: PrismaService) {}

  /** Creates a hackathon owned by the given author. */
  create(dto: CreateHackathonDto, authorId: string) {
    return this.prisma.hackathon.create({
      data: {
        name: dto.name,
        description: dto.description,
        startDate: dto.startsAt,
        endDate: dto.endsAt,
        isActive: dto.isActive,
        authorId,
      },
    });
  }

  findAll() {
    return this.prisma.hackathon.findMany();
  }

  async findOne(id: string) {
    const hackathon = await this.prisma.hackathon.findUnique({ where: { id } });

    if (!hackathon) {
      throw new NotFoundException(`Hackathon with id "${id}" not found`);
    }

    return hackathon;
  }

  async update(id: string, dto: UpdateHackathonDto) {
    await this.findOne(id); // 404 if it doesn't exist

    return this.prisma.hackathon.update({
      where: { id },
      // undefined fields are ignored by Prisma, so this is a true partial update.
      data: {
        name: dto.name,
        description: dto.description,
        startDate: dto.startsAt,
        endDate: dto.endsAt,
        isActive: dto.isActive,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // 404 if it doesn't exist

    return this.prisma.hackathon.delete({ where: { id } });
  }

  /** Registers the given user as a participant of an open hackathon. */
  async join(id: string, userId: string) {
    const hackathon = await this.findOne(id); // 404 if it doesn't exist

    if (!hackathon.isActive) {
      throw new BadRequestException('This hackathon is not active');
    }

    if (hackathon.endDate.getTime() <= Date.now()) {
      throw new BadRequestException('This hackathon has already ended');
    }

    try {
      return await this.prisma.hackathonParticipant.create({
        data: { hackathonId: id, userId },
      });
    } catch (error) {
      // Rely on the @@unique([hackathonId, userId]) constraint to reject
      // duplicate joins (race-safe, unlike a check-then-insert).
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException(
          'You have already joined this hackathon',
        );
      }
      throw error;
    }
  }
}
