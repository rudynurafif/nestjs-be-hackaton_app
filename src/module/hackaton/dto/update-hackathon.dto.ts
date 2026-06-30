import { PartialType } from '@nestjs/mapped-types';
import { CreateHackathonDto } from './create-hackathon.dto';

/**
 * All CreateHackathonDto fields, made optional — the same validation rules
 * still apply to any field that is provided (PATCH semantics).
 */
export class UpdateHackathonDto extends PartialType(CreateHackathonDto) {}
