import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RestaurantesModule } from './restaurantes/restaurantes.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { MetricsModule } from './metrics/metrics.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/rapidfood',
      { serverSelectionTimeoutMS: 5000 },
    ),
    AuthModule,
    HealthModule,
    MetricsModule,
    RestaurantesModule,
  ],
})
export class AppModule {}
