import { describe, it, expect, beforeEach } from 'vitest';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { CommunitiesService } from './communities.service.js';

describe('CommunitiesService', () => {
  let service: CommunitiesService;

  beforeEach(() => {
    service = new CommunitiesService();
  });

  it('creates a community with generated id and createdAt', () => {
    const c = service.create({ name: 'Nairobi Devs', description: 'Tech' });
    expect(c.id).toBeDefined();
    expect(c.createdAt).toBeInstanceOf(Date);
    expect(c.type).toBe('public');
  });

  it('rejects a missing name', () => {
    expect(() => service.create({ name: '' })).toThrow(BadRequestException);
  });

  it('lists all communities', () => {
    service.create({ name: 'A' });
    service.create({ name: 'B' });
    expect(service.findAll()).toHaveLength(2);
  });

  it('searches by name, case-insensitively', () => {
    service.create({ name: 'Nairobi Devs' });
    service.create({ name: 'Eldoret Farmers' });
    const result = service.findAll('nairobi');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Nairobi Devs');
  });

  it('finds one by id', () => {
    const c = service.create({ name: 'A' });
    expect(service.findOne(c.id)).toEqual(c);
  });

  it('throws 404 for a missing id', () => {
    expect(() => service.findOne('nope')).toThrow(NotFoundException);
  });
});