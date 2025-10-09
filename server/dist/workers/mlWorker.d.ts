import { Worker } from 'bullmq';
import { AnalysisRequest } from '../services/mlService';
declare const mlWorker: Worker<AnalysisRequest, any, string>;
export { mlWorker };
//# sourceMappingURL=mlWorker.d.ts.map