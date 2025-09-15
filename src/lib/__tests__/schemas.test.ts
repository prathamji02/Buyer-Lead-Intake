// src/lib/__tests__/schemas.test.ts
import { createBuyerSchema } from '../schemas';

// describe() groups related tests together
describe('createBuyerSchema', () => {

  // A valid payload to use as a base for our tests
  const validPayload = {
    fullName: 'John Doe',
    phone: '1234567890',
    city: 'Chandigarh',
    propertyType: 'Apartment',
    bhk: 'Two',
    purpose: 'Buy',
    timeline: 'Immediate',
    source: 'Website',
  };

  // 'it' defines a single test case
  it('should validate a correct payload without errors', () => {
    // expect() is an assertion. We expect this not to throw an error.
    expect(() => createBuyerSchema.parse(validPayload)).not.toThrow();
  });

  it('should fail if fullName is less than 2 characters', () => {
    const invalidPayload = { ...validPayload, fullName: 'A' };
    // We expect this to throw an error because the name is too short
    expect(() => createBuyerSchema.parse(invalidPayload)).toThrow();
  });
  
  it('should fail if budgetMax is less than budgetMin', () => {
    const invalidPayload = { 
      ...validPayload, 
      budgetMin: 5000000, 
      budgetMax: 4000000 
    };
    expect(() => createBuyerSchema.parse(invalidPayload)).toThrow();
  });

  it('should fail if BHK is missing for an Apartment', () => {
    const invalidPayload = { ...validPayload, bhk: undefined };
    expect(() => createBuyerSchema.parse(invalidPayload)).toThrow();
  });

  it('should pass if BHK is missing for a Plot', () => {
    const validPlotPayload = { 
      ...validPayload, 
      propertyType: 'Plot', 
      bhk: undefined 
    };
    expect(() => createBuyerSchema.parse(validPlotPayload)).not.toThrow();
  });
});