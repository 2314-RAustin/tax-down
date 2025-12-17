import { PipeTransform, Injectable, BadRequestException, ArgumentMetadata } from '@nestjs/common';

@Injectable()
export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const val = Number.parseInt(value, 10);

    if (Number.isNaN(val)) {
      throw new BadRequestException(`${metadata.data || 'Value'} must be a valid integer`);
    }

    return val;
  }
}
