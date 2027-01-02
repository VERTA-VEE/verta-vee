// Runs before every test file.
import { forget } from '../api/client.js';

window.scrollTo = vi.fn(); // the pretend browser has no scrolling
afterEach(() => forget());
