import { authenticatedRequest, authError } from '../../../utils/auth';
import type { ReportResponse, ReportType } from '../../reports/reports.types';

export interface Patient {
  id: string;
  fullName: string;
  age: number;
  email: string;
  mobileNumber: string;
}

export interface PatientDetail extends Patient {
  dateOfBirth: string;
  createdAt: string;
}

export interface PatientList {
  data: Patient[];
  meta: { count: number; page: number; pageSize: number; total: number; totalPages: number };
}

async function doctorRequest<T>(path: string, params: URLSearchParams, signal?: AbortSignal, headers?: HeadersInit): Promise<T> {
  const query = params.toString();
  const response = await authenticatedRequest('/api/doctor/patients' + path + (query ? '?' + query : ''), { signal, ...(headers && { headers }) });
  if (!response.ok) throw await authError(response);
  return response.json();
}

const patientPath = (id: string) => '/' + encodeURIComponent(id);

export const getPatients = (params: URLSearchParams, signal?: AbortSignal) =>
  doctorRequest<PatientList>('', params, signal);

export const getPatient = (id: string, signal?: AbortSignal) =>
  doctorRequest<PatientDetail>(patientPath(id), new URLSearchParams(), signal);

export const getPatientReadings = (id: string, params: URLSearchParams, signal?: AbortSignal) =>
  doctorRequest(patientPath(id) + '/readings', params, signal);

export const getPatientReport = (id: string, type: ReportType, date?: string, signal?: AbortSignal) =>
  doctorRequest<ReportResponse>(patientPath(id) + '/reports/' + type, new URLSearchParams(date ? { date } : {}), signal, {
    'X-Client-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
