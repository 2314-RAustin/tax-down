import { IsNumber, IsNotEmpty, Min } from 'class-validator';

export class SetAvailableCreditInputDto {
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Available credit must be a number with max 2 decimal places' },
  )
  @IsNotEmpty({ message: 'Available credit cannot be empty' })
  @Min(0, { message: 'Available credit cannot be negative' })
  readonly availableCredit: number;
}
