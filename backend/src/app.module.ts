import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MetricsModule } from './metrics/metrics.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// In Docker: RS URI with container names.
// In local dev: directConnection to primary — admin commands (rs.status, serverStatus) still work.
const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/?directConnection=true';

@Module({
  imports: [
    MongooseModule.forRoot(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      heartbeatFrequencyMS: 2000,
    }),
    MetricsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
