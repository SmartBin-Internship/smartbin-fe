import { describe, it, expect, vi, beforeEach } from 'vitest';
import { collectorService } from './collector.service';
import apiClient from '../lib/api';

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('collectorService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress console.error for cleaner test output
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('getMyCollections', () => {
    it('should fetch collection logs successfully when data is nested', async () => {
      const mockLogs = [
        { id: '1', binId: '1', collectedAt: '2024-01-01' },
        { id: '2', binId: '2', collectedAt: '2024-01-02' },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: mockLogs },
      });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual(mockLogs);
      expect(apiClient.get).toHaveBeenCalledWith('/collectors/logs');
    });

    it('should fetch collection logs when data is direct', async () => {
      const mockLogs = [
        { id: '1', binId: '1', collectedAt: '2024-01-01' },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockLogs,
      });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual(mockLogs);
      expect(apiClient.get).toHaveBeenCalledWith('/collectors/logs');
    });

    it('should return response.data when data is null', async () => {
      const mockResponse = {
        data: { data: null },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse);

      const result = await collectorService.getMyCollections();

      // The service returns response.data when data is null
      expect(result).toEqual({ data: null });
    });

    it('should handle API error', async () => {
      const error = new Error('Network error');
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(collectorService.getMyCollections()).rejects.toThrow(
        'Network error'
      );
      expect(apiClient.get).toHaveBeenCalledWith('/collectors/logs');
    });
  });
});
