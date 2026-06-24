import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
})
export class User {
  @Prop({
  type: [String],
  default: [],
})
fingerprints: string[];

  @Prop({
  default: false,
})
emailVerified: boolean;
  @Prop()
  email?: string;

  @Prop({
    enum: ['free', 'premium'],
    default: 'free',
  })
  tier: string;

  @Prop({
    default: 10,
  })
  remainingRuns: number;

  @Prop({
    default: 100,
  })
  maxRuns: number;

}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index(
  { email: 1 },
  {
    unique: true,
    sparse: true,
  },
);
