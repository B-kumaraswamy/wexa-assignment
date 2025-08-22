import mongoose, { Schema } from "mongoose";

const ConfigSchema = new Schema(
  {
    autoCloseEnabled: { type: Boolean, default: true },
    confidenceThreshold: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.78,
    
    },
    slaHours: { type: Number, default: 24 }, // optional, used in stretch goals
  },
  { timestamps: true }
);

export const Config = mongoose.model("Config", ConfigSchema);

// You can keep a single row (singleton pattern)
// ConfigSchema.statics.getSingleton = async function () {
//   const existing = await this.findOne();
//   return existing || this.create({});
// };

// export type ConfigDoc = InferSchemaType<typeof ConfigSchema> & {
//   // static typing helper (optional)
// };
// export interface ConfigModel extends mongoose.Model<ConfigDoc> {
//   getSingleton(): Promise<ConfigDoc>;
// }

// export const Config = mongoose.model<ConfigDoc, ConfigModel>(
//   "Config",
//   ConfigSchema
// );
