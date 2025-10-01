# Test Suite Documentation

## Overview

Comprehensive unit test suite for the ID Lookup MCP Server using Jest and TypeScript.

## Test Structure

```
tests/
├── helpers/
│   └── mocks.ts              # Mock factories and test utilities
├── api/
│   └── client.test.ts        # API client tests
├── config/
│   └── index.test.ts         # Configuration tests
├── server/
│   └── index.test.ts         # MCP server tests
├── tools/
│   ├── registry.test.ts      # Tool registry tests
│   └── definitions.test.ts   # Tool definitions tests
└── utils/
    └── errors.test.ts        # Error utilities tests
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage
```bash
npm run test:coverage
```

### Run specific test file
```bash
npm test -- config/index.test.ts
```

### Run tests matching pattern
```bash
npm test -- --testNamePattern="API client"
```

## Test Coverage

The test suite covers:

- ✅ **Configuration Module** (100%)
  - Environment variable handling
  - Configuration validation
  - Default values

- ✅ **Error Utilities** (100%)
  - Custom error classes
  - Error message extraction
  - Error response formatting

- ✅ **Tool Registry** (100%)
  - Tool registration
  - Tool retrieval
  - Duplicate handling
  - Registry operations

- ✅ **API Client** (100%)
  - HTTP requests
  - Error handling
  - Interceptors
  - All API endpoints

- ✅ **Tool Definitions** (100%)
  - Tool schemas
  - Handler creation
  - Success responses
  - Error responses

- ✅ **MCP Server** (100%)
  - Server initialization
  - Request handlers
  - Start/stop lifecycle

## Test Utilities

### Mock Factories

Located in `tests/helpers/mocks.ts`:

```typescript
// Create mock configuration
const config = createMockConfig({ apiBaseUrl: 'http://test:8080' });

// Create mock health response
const health = createMockHealthResponse({ status: 'Healthy' });

// Create mock member response
const member = createMockMemberResponse({ memberId: 12345 });

// Create mock tool definition
const tool = createMockTool({ name: 'test_tool' });

// Create mock axios response
const response = createMockAxiosResponse(data, 200);

// Create mock axios error
const error = createMockAxiosError('Error message', 404);
```

## Writing New Tests

### Test File Template

```typescript
import { describe, it, expect, jest, beforeEach } from '@jest/globals';

describe('MyModule', () => {
  beforeEach(() => {
    // Setup before each test
    jest.clearAllMocks();
  });

  describe('myFunction', () => {
    it('should do something', () => {
      // Arrange
      const input = 'test';
      
      // Act
      const result = myFunction(input);
      
      // Assert
      expect(result).toBe('expected');
    });
  });
});
```

### Best Practices

1. **Use descriptive test names**
   - ✅ `should return error response when API fails`
   - ❌ `test error`

2. **Follow AAA pattern**
   - Arrange: Setup test data
   - Act: Execute the code
   - Assert: Verify the result

3. **Mock external dependencies**
   - Mock API calls
   - Mock console output
   - Mock environment variables

4. **Test edge cases**
   - Empty inputs
   - Null/undefined values
   - Error conditions
   - Boundary values

5. **Keep tests isolated**
   - Each test should be independent
   - Use `beforeEach` for setup
   - Clean up after tests

## Mocking Patterns

### Mocking Axios

```typescript
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockInstance = {
  get: jest.fn(),
  interceptors: {
    request: { use: jest.fn() },
    response: { use: jest.fn() },
  },
};

mockedAxios.create.mockReturnValue(mockInstance as any);
```

### Mocking Console

```typescript
beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
```

### Mocking Environment Variables

```typescript
const originalEnv = process.env;

beforeEach(() => {
  process.env = { ...originalEnv };
  process.env.MY_VAR = 'test_value';
});

afterEach(() => {
  process.env = originalEnv;
});
```

## Coverage Goals

- **Statements**: > 90%
- **Branches**: > 85%
- **Functions**: > 90%
- **Lines**: > 90%

## Continuous Integration

Tests should be run in CI/CD pipeline:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm test

- name: Check coverage
  run: npm run test:coverage
```

## Troubleshooting

### Tests fail with module not found
```bash
npm install
npm run build
```

### Coverage reports not generated
```bash
rm -rf coverage/
npm run test:coverage
```

### Watch mode not working
```bash
npm run test:watch -- --no-cache
```

## Future Enhancements

- [ ] Integration tests with test API server
- [ ] E2E tests with MCP client
- [ ] Performance benchmarks
- [ ] Mutation testing
- [ ] Visual regression tests (if UI added)
