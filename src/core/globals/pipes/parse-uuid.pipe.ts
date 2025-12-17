import { PipeTransform, Injectable, BadRequestException, ArgumentMetadata } from '@nestjs/common';
import { validate as validateUUID } from 'uuid';

@Injectable()
export class ParseUUIDPipe implements PipeTransform<string, string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    if (!value) {
      throw new BadRequestException(`${metadata.data || 'UUID'} is required`);
    }

    if (!validateUUID(value)) {
      throw new BadRequestException(`${metadata.data || 'Value'} must be a valid UUID`);
    }

    return value;
  }
}
