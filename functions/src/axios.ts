import axios from 'axios';

const secret = 'dda76732d2e84ea7bdf62202ad0474ec';
const userId = 'QeysumzNxsWp1R6kDGCGPDtfAjl1';

export async function get<T>(url: string): Promise<T> {
  try {
    const { data } = await axios.get<T>(url, headers());
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return error.message as T;
    } else {
      return 'An unexpected error occurred' as T;
    }
  }
}

export async function post<T>(url: string, body: T): Promise<any> {
  try {
    const { data } = await axios.post<T>(url, body, headers());
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return error.message as T;
    } else {
      return 'An unexpected error occurred' as T;
    }
  }
}

function headers() {
  return {
    headers: {
      Authorization: secret,
      'X-User-ID': userId,
      'Content-Type': 'application/json',
    },
  };
}
