import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBooleanString, IsIn, IsInt, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchProductsQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sellerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPriceCents?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPriceCents?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  ratingMin?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBooleanString()
  inStock?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBooleanString()
  freeShipping?: string;

  @ApiPropertyOptional({ description: 'JSON object string with attribute filters.' })
  @IsOptional()
  @IsString()
  attributes?: string;

  @ApiPropertyOptional({ enum: ['relevance', 'price_asc', 'price_desc', 'rating_desc', 'newest', 'best_seller'] })
  @IsOptional()
  @IsIn(['relevance', 'price_asc', 'price_desc', 'rating_desc', 'newest', 'best_seller'])
  sort?: 'relevance' | 'price_asc' | 'price_desc' | 'rating_desc' | 'newest' | 'best_seller';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number;
}

export class TermQueryDto {
  @ApiProperty()
  @IsString()
  term!: string;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;
}

export class ProductViewDto {
  @ApiProperty()
  @IsString()
  listingId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerId?: string;
}

export class ListingSearchDocumentDto {
  @ApiProperty()
  @IsString()
  listingId!: string;

  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  description!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty()
  @IsString()
  categoryId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryName?: string;

  @ApiProperty()
  @IsString()
  sellerId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sellerName?: string;

  @ApiPropertyOptional({ enum: ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'PAUSED', 'ARCHIVED', 'BLOCKED', 'REJECTED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'PAUSED', 'ARCHIVED', 'BLOCKED', 'REJECTED'])
  status?: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'PAUSED' | 'ARCHIVED' | 'BLOCKED' | 'REJECTED';

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;
}
