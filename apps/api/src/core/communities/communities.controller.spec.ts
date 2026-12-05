import { describe, it, expect, beforeEach } from 'vitest';
import { CommunitiesController } from './communities.controller.js';
import { CommunitiesService } from './communities.service.js';

describe('CommunitiesController', () => {
  let controller: CommunitiesController;

  beforeEach(() => {
    controller = new CommunitiesController(new CommunitiesService());
  });

  it('POST then GET list and GET by id', () => {
    const created = controller.create({ name: 'Test' });
    expect(controller.findAll()).toContain(created);
    expect(controller.findOne(created.id)).toEqual(created);
  });

  it('passes the search query through', () => {
    controller.create({ name: 'Alpha' });
    controller.create({ name: 'Beta' });
    expect(controller.findAll('alp')).toHaveLength(1);
  });

  it('GET by unknown id throws', () => {
    expect(() => controller.findOne('missing')).toThrow();
  });
});