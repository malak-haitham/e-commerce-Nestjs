/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-catrgory.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name, description } = createCategoryDto;


    const existingCategory = await this.categoryRepository.findOne({
      where: { name :name},
    });

    if (existingCategory) {
      throw new ConflictException('Category already exists');
    }

    const category = this.categoryRepository.create({
      name,
      description,
    });

    return this.categoryRepository.save(category);
  }

  async findAll(offset: number = 0, limit: number = 10): Promise<{ data: Category[]; count: number }> {
    const [data, count] = await this.categoryRepository.findAndCount({
      skip: offset,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { data, count };
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(id: number, updateData: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    const { name, description } = updateData;

    if (name && name !== category.name) {
      const existingCategory = await this.categoryRepository.findOne({
         where: { name } 
        });
      if (existingCategory) {
        throw new ConflictException('Category name already exists');
      }
      category.name = name;
    }
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;

    return this.categoryRepository.save(category);
  }

  async remove(id: number): Promise<{ message: string }> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);
    return { message: 'Category deleted successfully' };
  }
}
