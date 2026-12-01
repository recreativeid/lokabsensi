import type { AttendanceLog, CheckinStatus, CheckoutStatus } from './types';

export interface SeedTeacher {
  full_name: string;
  username: string;
  role_label: string;
}

export type SeedAttendanceTuple = readonly [
  username: string,
  dateIso: string,
  checkinHHMM: string,
  checkinStatus: CheckinStatus,
  checkoutHHMM: string | null,
  checkoutStatus: CheckoutStatus | null,
  distanceMeters: number,
];

export const SEED_SETTINGS = {
  org_name: 'BA AR RAHMAH',
  org_subtitle: 'TK & PAUD Ceria',
  logo_url: './assets/logo.jpg',
  target_lat: -7.31533,
  target_lng: 110.17606,
  radius_meters: 30000,
  max_checkin_time: '09:00',
  min_checkout_time: '15:00',
} as const;

export const SEED_TEACHERS: readonly SeedTeacher[] = [
  { full_name: 'Sri rejeki, S.Pd', username: 'sri123', role_label: 'Guru' },
  { full_name: 'Ririn Agustina, S.Pd', username: 'ririn123', role_label: 'Guru' },
  { full_name: 'Isrofatun', username: 'tun123', role_label: 'Guru' },
  { full_name: 'Fitriyani, S.Pd', username: 'fitri123', role_label: 'Guru' },
  { full_name: 'Ririn Agustina, S.Pd', username: 'ririn1981', role_label: 'Guru' },
  { full_name: 'Ifadatul Munifah, S.Pd', username: 'ifa123', role_label: 'Guru' },
  { full_name: 'Puji Setiya Utami, S.Ag', username: 'tami123', role_label: 'Guru' },
  { full_name: 'Sri Mutinah, S.Pd', username: 'mut123', role_label: 'Guru' },
  { full_name: 'Indra Hardiyanti, S.Pd', username: 'indra123', role_label: 'Guru' },
  { full_name: 'Anasty Idhatul Nasekha, S.Pd', username: 'nasty123', role_label: 'Guru' },
  { full_name: 'Siti Nur Arifah', username: 'rifa123', role_label: 'Guru' },
  { full_name: 'Siti Muyassaroh', username: 'muyas123', role_label: 'Guru' },
  { full_name: 'Siti Anddani Ratila Gunawan, S.Pd.', username: 'lala123', role_label: 'Guru' },
];

export const SEED_ATTENDANCE_ROWS: readonly SeedAttendanceTuple[] = [
  // 01/12/2026
  ['indra123', '2026-12-01', '07:26', 'Tepat Waktu', null, null, 5317],
  ['fitri123', '2026-12-01', '07:12', 'Tepat Waktu', null, null, 5316],
  ['tami123', '2026-12-01', '07:10', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-12-01', '07:08', 'Tepat Waktu', null, null, 5312],
  ['ririn123', '2026-12-01', '07:06', 'Tepat Waktu', null, null, 5315],
  ['mut123', '2026-12-01', '07:05', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-12-01', '06:54', 'Tepat Waktu', null, null, 5315],
  ['tun123', '2026-12-01', '06:41', 'Tepat Waktu', null, null, 5316],
  ['nasty123', '2026-12-01', '06:31', 'Tepat Waktu', null, null, 5315],

  // 30/11/2026
  ['fitri123', '2026-11-30', '07:30', 'Tepat Waktu', null, null, 5321],
  ['ririn123', '2026-11-30', '07:06', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-30', '07:04', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-30', '07:01', 'Tepat Waktu', null, null, 5316],
  ['mut123', '2026-11-30', '07:01', 'Tepat Waktu', null, null, 5315],
  ['nasty123', '2026-11-30', '07:00', 'Tepat Waktu', null, null, 5314],
  ['tami123', '2026-11-30', '06:57', 'Tepat Waktu', '15:57', 'Pulang', 5316],
  ['ifa123', '2026-11-30', '06:40', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-11-30', '06:25', 'Tepat Waktu', null, null, 5315],

  // 28/11/2026
  ['muyas123', '2026-11-28', '08:19', 'Tepat Waktu', null, null, 5320],
  ['tun123', '2026-11-28', '07:44', 'Tepat Waktu', '16:36', 'Pulang', 5315],
  ['tami123', '2026-11-28', '07:25', 'Tepat Waktu', '15:45', 'Pulang', 5315],
  ['mut123', '2026-11-28', '07:10', 'Tepat Waktu', null, null, 5321],
  ['ifa123', '2026-11-28', '07:04', 'Tepat Waktu', null, null, 5314],
  ['nasty123', '2026-11-28', '06:53', 'Tepat Waktu', null, null, 5315],
  ['lala123', '2026-11-28', '06:27', 'Tepat Waktu', null, null, 5315],

  // 27/11/2026
  ['lala123', '2026-11-27', '15:00', 'Terlambat', '15:00', 'Pulang', 5324],
  ['fitri123', '2026-11-27', '07:51', 'Tepat Waktu', null, null, 5314],
  ['mut123', '2026-11-27', '07:13', 'Tepat Waktu', null, null, 5314],
  ['ifa123', '2026-11-27', '07:09', 'Tepat Waktu', null, null, 5314],
  ['tun123', '2026-11-27', '07:08', 'Tepat Waktu', '15:01', 'Pulang', 5322],
  ['muyas123', '2026-11-27', '07:07', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-27', '07:06', 'Tepat Waktu', null, null, 5315],
  ['rifa123', '2026-11-27', '07:01', 'Tepat Waktu', null, null, 5316],
  ['tami123', '2026-11-27', '06:55', 'Tepat Waktu', '13:09', 'Pulang', 5317],

  // 26/11/2026
  ['fitri123', '2026-11-26', '08:07', 'Tepat Waktu', null, null, 5315],
  ['mut123', '2026-11-26', '07:12', 'Tepat Waktu', null, null, 5312],
  ['ifa123', '2026-11-26', '07:08', 'Tepat Waktu', null, null, 5318],
  ['rifa123', '2026-11-26', '07:02', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-26', '06:59', 'Tepat Waktu', null, null, 5315],
  ['lala123', '2026-11-26', '06:58', 'Tepat Waktu', null, null, 5315],
  ['tun123', '2026-11-26', '06:57', 'Tepat Waktu', null, null, 5314],
  ['nasty123', '2026-11-26', '06:57', 'Tepat Waktu', null, null, 5314],
  ['tami123', '2026-11-26', '06:17', 'Tepat Waktu', '16:22', 'Pulang', 5324],

  // 25/11/2026
  ['rifa123', '2026-11-25', '08:50', 'Tepat Waktu', null, null, 5315],
  ['fitri123', '2026-11-25', '07:41', 'Tepat Waktu', null, null, 5314],
  ['ifa123', '2026-11-25', '07:09', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-25', '07:05', 'Tepat Waktu', null, null, 5315],
  ['sri123', '2026-11-25', '07:03', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-25', '07:03', 'Tepat Waktu', null, null, 5315],
  ['mut123', '2026-11-25', '06:52', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-25', '06:52', 'Tepat Waktu', '15:04', 'Pulang', 5314],

  // 24/11/2026
  ['nasty123', '2026-11-24', '07:37', 'Tepat Waktu', null, null, 5314],
  ['fitri123', '2026-11-24', '07:23', 'Tepat Waktu', '15:23', 'Pulang', 5324],
  ['mut123', '2026-11-24', '07:22', 'Tepat Waktu', null, null, 5315],
  ['tun123', '2026-11-24', '07:08', 'Tepat Waktu', '19:03', 'Pulang', 5315],
  ['muyas123', '2026-11-24', '06:57', 'Tepat Waktu', null, null, 5315],
  ['rifa123', '2026-11-24', '06:43', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-24', '06:39', 'Tepat Waktu', '15:20', 'Pulang', 5314],

  // 23/11/2026
  ['tun123', '2026-11-23', '07:13', 'Tepat Waktu', null, null, 5315],
  ['nasty123', '2026-11-23', '07:08', 'Tepat Waktu', null, null, 5314],
  ['indra123', '2026-11-23', '06:54', 'Tepat Waktu', null, null, 5315],
  ['mut123', '2026-11-23', '06:51', 'Tepat Waktu', null, null, 5315],
  ['fitri123', '2026-11-23', '06:40', 'Tepat Waktu', null, null, 5309],
  ['tami123', '2026-11-23', '06:40', 'Tepat Waktu', '16:31', 'Pulang', 5314],
  ['muyas123', '2026-11-23', '06:32', 'Tepat Waktu', null, null, 5315],
  ['ifa123', '2026-11-23', '06:25', 'Tepat Waktu', null, null, 5315],

  // 21/11/2026
  ['fitri123', '2026-11-21', '07:52', 'Tepat Waktu', null, null, 5314],
  ['muyas123', '2026-11-21', '07:11', 'Tepat Waktu', null, null, 5314],
  ['nasty123', '2026-11-21', '07:10', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-21', '07:09', 'Tepat Waktu', null, null, 5318],
  ['lala123', '2026-11-21', '06:51', 'Tepat Waktu', null, null, 5315],

  // 20/11/2026
  ['mut123', '2026-11-20', '08:06', 'Tepat Waktu', null, null, 4670],
  ['ifa123', '2026-11-20', '07:23', 'Tepat Waktu', null, null, 5315],
  ['lala123', '2026-11-20', '07:13', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-11-20', '07:00', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-20', '06:59', 'Tepat Waktu', '15:42', 'Pulang', 5315],
  ['tun123', '2026-11-20', '06:51', 'Tepat Waktu', null, null, 5316],
  ['indra123', '2026-11-20', '06:35', 'Tepat Waktu', null, null, 5315],
  ['rifa123', '2026-11-20', '06:26', 'Tepat Waktu', null, null, 5317],

  // 19/11/2026
  ['tun123', '2026-11-19', '15:43', 'Terlambat', '15:43', 'Pulang', 9847],
  ['fitri123', '2026-11-19', '08:05', 'Tepat Waktu', '16:17', 'Pulang', 5315],
  ['mut123', '2026-11-19', '07:41', 'Tepat Waktu', null, null, 5312],
  ['nasty123', '2026-11-19', '07:30', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-11-19', '07:03', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-19', '07:01', 'Tepat Waktu', '17:17', 'Pulang', 5315],
  ['muyas123', '2026-11-19', '06:21', 'Tepat Waktu', null, null, 5315],

  // 18/11/2026
  ['ifa123', '2026-11-18', '07:49', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-18', '07:45', 'Tepat Waktu', null, null, 5308],
  ['sri123', '2026-11-18', '07:34', 'Tepat Waktu', null, null, 5316],
  ['mut123', '2026-11-18', '07:15', 'Tepat Waktu', null, null, 5319],
  ['nasty123', '2026-11-18', '07:04', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-18', '07:03', 'Tepat Waktu', null, null, 5315],
  ['tun123', '2026-11-18', '06:57', 'Tepat Waktu', '14:42', 'Pulang', 5316],
  ['rifa123', '2026-11-18', '06:55', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-18', '06:53', 'Tepat Waktu', '15:13', 'Pulang', 5315],

  // 17/11/2026
  ['tun123', '2026-11-17', '08:24', 'Tepat Waktu', '14:29', 'Pulang', 5315],
  ['mut123', '2026-11-17', '07:12', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-17', '07:08', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-11-17', '07:04', 'Tepat Waktu', null, null, 5315],
  ['nasty123', '2026-11-17', '06:59', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-17', '06:57', 'Tepat Waktu', '15:43', 'Pulang', 5314],
  ['rifa123', '2026-11-17', '06:55', 'Tepat Waktu', null, null, 5315],

  // 16/11/2026
  ['tun123', '2026-11-16', '07:21', 'Tepat Waktu', '16:05', 'Pulang', 5318],
  ['ririn123', '2026-11-16', '07:21', 'Tepat Waktu', null, null, 5318],
  ['nasty123', '2026-11-16', '07:14', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-16', '07:10', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-16', '07:05', 'Tepat Waktu', null, null, 5316],
  ['tami123', '2026-11-16', '07:03', 'Tepat Waktu', '15:19', 'Pulang', 5315],
  ['mut123', '2026-11-16', '07:02', 'Tepat Waktu', null, null, 5315],
  ['rifa123', '2026-11-16', '06:23', 'Tepat Waktu', null, null, 5316],

  // 14/11/2026
  ['indra123', '2026-11-14', '07:21', 'Tepat Waktu', null, null, 5315],
  ['tun123', '2026-11-14', '07:19', 'Tepat Waktu', '15:07', 'Pulang', 5321],
  ['mut123', '2026-11-14', '07:09', 'Tepat Waktu', null, null, 5315],
  ['ririn123', '2026-11-14', '07:06', 'Tepat Waktu', null, null, 5317],
  ['ifa123', '2026-11-14', '07:06', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-14', '07:05', 'Tepat Waktu', null, null, 5316],
  ['nasty123', '2026-11-14', '07:04', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-14', '07:00', 'Tepat Waktu', '15:26', 'Pulang', 5315],
  ['rifa123', '2026-11-14', '06:25', 'Tepat Waktu', null, null, 5317],

  // 13/11/2026
  ['fitri123', '2026-11-13', '09:49', 'Terlambat', null, null, 5319],
  ['tun123', '2026-11-13', '07:58', 'Tepat Waktu', '13:03', 'Pulang', 5318],
  ['indra123', '2026-11-13', '07:19', 'Tepat Waktu', null, null, 5315],
  ['mut123', '2026-11-13', '07:16', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-13', '07:07', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-11-13', '06:59', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-11-13', '06:56', 'Tepat Waktu', '13:28', 'Pulang', 5316],

  // 12/11/2026
  ['nasty123', '2026-11-12', '07:57', 'Tepat Waktu', null, null, 5314],
  ['tun123', '2026-11-12', '07:47', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-11-12', '07:43', 'Tepat Waktu', null, null, 5284],
  ['mut123', '2026-11-12', '07:15', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-11-12', '07:13', 'Tepat Waktu', null, null, 5318],
  ['rifa123', '2026-11-12', '07:03', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-11-12', '06:26', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-11-12', '06:25', 'Tepat Waktu', '16:23', 'Pulang', 5321],

  // 11/11/2026
  ['fitri123', '2026-11-11', '07:09', 'Tepat Waktu', '15:04', 'Pulang', 5323],
  ['nasty123', '2026-11-11', '07:08', 'Tepat Waktu', null, null, 5317],
  ['ifa123', '2026-11-11', '07:08', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-11-11', '07:04', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-11', '07:03', 'Tepat Waktu', null, null, 5318],
  ['rifa123', '2026-11-11', '07:03', 'Tepat Waktu', null, null, 5318],
  ['lala123', '2026-11-11', '07:01', 'Tepat Waktu', null, null, 5319],
  ['tun123', '2026-11-11', '06:55', 'Tepat Waktu', '15:01', 'Pulang', 5319],
  ['tami123', '2026-11-11', '06:54', 'Tepat Waktu', '16:08', 'Pulang', 5319],
  ['indra123', '2026-11-11', '06:52', 'Tepat Waktu', null, null, 5318],

  // 10/11/2026
  ['fitri123', '2026-11-10', '07:30', 'Tepat Waktu', '14:44', 'Pulang', 5322],
  ['mut123', '2026-11-10', '07:19', 'Tepat Waktu', null, null, 5313],
  ['ririn123', '2026-11-10', '07:13', 'Tepat Waktu', null, null, 5313],
  ['tun123', '2026-11-10', '07:08', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-11-10', '07:07', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-11-10', '06:57', 'Tepat Waktu', null, null, 5318],
  ['indra123', '2026-11-10', '06:51', 'Tepat Waktu', null, null, 5318],
  ['tami123', '2026-11-10', '06:50', 'Tepat Waktu', '15:23', 'Pulang', 5318],
  ['rifa123', '2026-11-10', '06:47', 'Tepat Waktu', null, null, 5317],

  // 09/11/2026
  ['tun123', '2026-11-09', '08:53', 'Tepat Waktu', null, null, 5318],
  ['sri123', '2026-11-09', '08:22', 'Tepat Waktu', null, null, 5319],
  ['ifa123', '2026-11-09', '07:14', 'Tepat Waktu', null, null, 5318],
  ['lala123', '2026-11-09', '07:12', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-09', '07:04', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-11-09', '07:01', 'Tepat Waktu', null, null, 5322],
  ['nasty123', '2026-11-09', '07:01', 'Tepat Waktu', null, null, 5318],
  ['tami123', '2026-11-09', '06:56', 'Tepat Waktu', '17:07', 'Pulang', 5318],
  ['fitri123', '2026-11-09', '06:51', 'Tepat Waktu', '17:36', 'Pulang', 5319],
  ['indra123', '2026-11-09', '06:32', 'Tepat Waktu', null, null, 5313],
  ['rifa123', '2026-11-09', '06:28', 'Tepat Waktu', null, null, 5317],

  // 07/11/2026
  ['indra123', '2026-11-07', '07:46', 'Tepat Waktu', null, null, 5301],
  ['mut123', '2026-11-07', '07:25', 'Tepat Waktu', null, null, 5327],
  ['nasty123', '2026-11-07', '07:17', 'Tepat Waktu', null, null, 5318],
  ['ririn123', '2026-11-07', '07:16', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-11-07', '07:08', 'Tepat Waktu', null, null, 5322],
  ['ifa123', '2026-11-07', '07:04', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-07', '07:02', 'Tepat Waktu', null, null, 5319],
  ['tami123', '2026-11-07', '06:58', 'Tepat Waktu', '15:22', 'Pulang', 5319],
  ['fitri123', '2026-11-07', '06:35', 'Tepat Waktu', null, null, 5319],
  ['lala123', '2026-11-07', '06:31', 'Tepat Waktu', null, null, 5319],

  // 06/11/2026
  ['mut123', '2026-11-06', '07:12', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-06', '07:09', 'Tepat Waktu', null, null, 5317],
  ['indra123', '2026-11-06', '07:06', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-11-06', '07:05', 'Tepat Waktu', null, null, 5325],
  ['nasty123', '2026-11-06', '07:03', 'Tepat Waktu', null, null, 5319],
  ['ifa123', '2026-11-06', '06:59', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-11-06', '06:48', 'Tepat Waktu', '11:29', 'Pulang', 5322],
  ['rifa123', '2026-11-06', '06:48', 'Tepat Waktu', null, null, 5322],
  ['tami123', '2026-11-06', '06:15', 'Tepat Waktu', '12:48', 'Pulang', 5318],

  // 05/11/2026
  ['indra123', '2026-11-05', '07:40', 'Tepat Waktu', null, null, 5309],
  ['fitri123', '2026-11-05', '07:16', 'Tepat Waktu', '14:32', 'Pulang', 5319],
  ['mut123', '2026-11-05', '07:01', 'Tepat Waktu', null, null, 5321],
  ['nasty123', '2026-11-05', '06:56', 'Tepat Waktu', null, null, 5318],
  ['rifa123', '2026-11-05', '06:54', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-11-05', '06:50', 'Tepat Waktu', '16:20', 'Pulang', 5318],
  ['muyas123', '2026-11-05', '06:28', 'Tepat Waktu', null, null, 5318],

  // 04/11/2026
  ['tami123', '2026-11-04', '15:42', 'Terlambat', '15:42', 'Pulang', 12663],
  ['fitri123', '2026-11-04', '07:15', 'Tepat Waktu', null, null, 5319],
  ['ifa123', '2026-11-04', '07:14', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-04', '07:10', 'Tepat Waktu', null, null, 5320],
  ['tun123', '2026-11-04', '07:10', 'Tepat Waktu', '16:00', 'Pulang', 5318],
  ['nasty123', '2026-11-04', '07:08', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-11-04', '07:03', 'Tepat Waktu', '15:35', 'Pulang', 5318],
  ['lala123', '2026-11-04', '07:02', 'Tepat Waktu', null, null, 5318],
  ['indra123', '2026-11-04', '07:02', 'Tepat Waktu', null, null, 5318],
  ['rifa123', '2026-11-04', '06:57', 'Tepat Waktu', null, null, 5318],

  // 03/11/2026
  ['mut123', '2026-11-03', '07:53', 'Tepat Waktu', null, null, 5318],
  ['ifa123', '2026-11-03', '07:33', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-11-03', '07:24', 'Tepat Waktu', '16:16', 'Pulang', 5318],
  ['rifa123', '2026-11-03', '07:12', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-03', '07:06', 'Tepat Waktu', null, null, 5318],
  ['tami123', '2026-11-03', '07:00', 'Tepat Waktu', '19:26', 'Pulang', 5319],
  ['lala123', '2026-11-03', '06:58', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-11-03', '06:25', 'Tepat Waktu', '17:50', 'Pulang', 5319],

  // 02/11/2026
  ['indra123', '2026-11-02', '07:57', 'Tepat Waktu', null, null, 5303],
  ['tun123', '2026-11-02', '07:10', 'Tepat Waktu', '19:04', 'Pulang', 5318],
  ['fitri123', '2026-11-02', '07:07', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-11-02', '07:02', 'Tepat Waktu', null, null, 5321],
  ['tami123', '2026-11-02', '07:00', 'Tepat Waktu', '17:46', 'Pulang', 5318],
  ['mut123', '2026-11-02', '07:00', 'Tepat Waktu', null, null, 5318],
  ['ifa123', '2026-11-02', '06:38', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-11-02', '06:28', 'Tepat Waktu', null, null, 5318],

  // 31/10/2026
  ['indra123', '2026-10-31', '08:12', 'Tepat Waktu', null, null, 5304],
  ['tun123', '2026-10-31', '08:09', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-10-31', '07:27', 'Tepat Waktu', null, null, 5323],
  ['ifa123', '2026-10-31', '07:24', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-31', '07:04', 'Tepat Waktu', '16:09', 'Pulang', 5320],
  ['lala123', '2026-10-31', '07:02', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-10-31', '07:01', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-10-31', '07:01', 'Tepat Waktu', null, null, 5322],
  ['rifa123', '2026-10-31', '07:00', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-10-31', '06:32', 'Tepat Waktu', '16:39', 'Pulang', 5322],

  // 30/10/2026
  ['nasty123', '2026-10-30', '07:40', 'Tepat Waktu', null, null, 5317],
  ['mut123', '2026-10-30', '07:28', 'Tepat Waktu', null, null, 5320],
  ['indra123', '2026-10-30', '07:22', 'Tepat Waktu', null, null, 5318],
  ['ifa123', '2026-10-30', '07:19', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-10-30', '07:09', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-10-30', '07:09', 'Tepat Waktu', '14:48', 'Pulang', 5319],
  ['tami123', '2026-10-30', '06:57', 'Tepat Waktu', '12:40', 'Pulang', 5315],
  ['tun123', '2026-10-30', '06:47', 'Tepat Waktu', '12:17', 'Pulang', 5318],
  ['muyas123', '2026-10-30', '06:33', 'Tepat Waktu', null, null, 5317],

  // 29/10/2026
  ['mut123', '2026-10-29', '07:25', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-10-29', '06:55', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-29', '06:54', 'Tepat Waktu', '15:59', 'Pulang', 5317],
  ['muyas123', '2026-10-29', '06:52', 'Tepat Waktu', null, null, 5318],
  ['nasty123', '2026-10-29', '06:47', 'Tepat Waktu', null, null, 5318],
  ['tun123', '2026-10-29', '06:37', 'Tepat Waktu', '17:09', 'Pulang', 5321],

  // 28/10/2026
  ['indra123', '2026-10-28', '07:32', 'Tepat Waktu', null, null, 5317],
  ['ifa123', '2026-10-28', '07:20', 'Tepat Waktu', null, null, 5317],
  ['mut123', '2026-10-28', '07:19', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-10-28', '07:05', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-10-28', '07:05', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-10-28', '07:02', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-10-28', '07:01', 'Tepat Waktu', null, null, 5317],
  ['lala123', '2026-10-28', '06:58', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-10-28', '06:57', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-28', '06:49', 'Tepat Waktu', '15:54', 'Pulang', 5320],
  ['ririn123', '2026-10-28', '06:21', 'Tepat Waktu', null, null, 5317],

  // 27/10/2026
  ['mut123', '2026-10-27', '07:21', 'Tepat Waktu', null, null, 5316],
  ['fitri123', '2026-10-27', '07:07', 'Tepat Waktu', '14:44', 'Pulang', 5320],
  ['tun123', '2026-10-27', '07:03', 'Tepat Waktu', '15:09', 'Pulang', 5317],
  ['muyas123', '2026-10-27', '07:03', 'Tepat Waktu', null, null, 5314],
  ['nasty123', '2026-10-27', '07:03', 'Tepat Waktu', null, null, 5318],
  ['lala123', '2026-10-27', '07:00', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-10-27', '06:44', 'Tepat Waktu', null, null, 5318],
  ['tami123', '2026-10-27', '06:25', 'Tepat Waktu', '15:37', 'Pulang', 5326],

  // 26/10/2026
  ['sri123', '2026-10-26', '11:10', 'Terlambat', null, null, 5222],
  ['rifa123', '2026-10-26', '09:51', 'Terlambat', null, null, 5317],
  ['fitri123', '2026-10-26', '07:20', 'Tepat Waktu', null, null, 5317],
  ['mut123', '2026-10-26', '07:19', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-26', '07:10', 'Tepat Waktu', '15:22', 'Pulang', 5319],
  ['indra123', '2026-10-26', '06:59', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-10-26', '06:58', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-10-26', '06:58', 'Tepat Waktu', null, null, 5315],
  ['ifa123', '2026-10-26', '06:24', 'Tepat Waktu', null, null, 5318],

  // 23/10/2026
  ['mut123', '2026-10-23', '07:34', 'Tepat Waktu', null, null, 7499],
  ['indra123', '2026-10-23', '07:18', 'Tepat Waktu', null, null, 5317],
  ['ifa123', '2026-10-23', '07:18', 'Tepat Waktu', null, null, 5316],
  ['muyas123', '2026-10-23', '07:02', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-10-23', '06:57', 'Tepat Waktu', '11:35', 'Pulang', 5316],
  ['nasty123', '2026-10-23', '06:55', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-10-23', '06:53', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-10-23', '06:17', 'Tepat Waktu', '20:13', 'Pulang', 5317],

  // 22/10/2026
  ['mut123', '2026-10-22', '14:21', 'Terlambat', null, null, 7504],
  ['indra123', '2026-10-22', '07:25', 'Tepat Waktu', null, null, 5318],
  ['ifa123', '2026-10-22', '07:24', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-10-22', '07:21', 'Tepat Waktu', '15:17', 'Pulang', 5314],
  ['lala123', '2026-10-22', '07:04', 'Tepat Waktu', null, null, 5315],
  ['fitri123', '2026-10-22', '07:04', 'Tepat Waktu', null, null, 5325],
  ['nasty123', '2026-10-22', '07:04', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-22', '06:30', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-10-22', '06:24', 'Tepat Waktu', null, null, 5315],

  // 21/10/2026
  ['mut123', '2026-10-21', '15:35', 'Terlambat', '15:35', 'Pulang', 7499],
  ['tun123', '2026-10-21', '08:15', 'Tepat Waktu', null, null, 5313],
  ['tami123', '2026-10-21', '07:22', 'Tepat Waktu', '17:41', 'Pulang', 5317],
  ['fitri123', '2026-10-21', '07:14', 'Tepat Waktu', '14:51', 'Pulang', 5319],
  ['indra123', '2026-10-21', '07:14', 'Tepat Waktu', null, null, 5319],
  ['nasty123', '2026-10-21', '07:09', 'Tepat Waktu', null, null, 5315],
  ['rifa123', '2026-10-21', '07:07', 'Tepat Waktu', null, null, 5316],
  ['ifa123', '2026-10-21', '07:07', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-10-21', '07:06', 'Tepat Waktu', null, null, 5317],
  ['lala123', '2026-10-21', '07:05', 'Tepat Waktu', null, null, 5315],

  // 20/10/2026
  ['tun123', '2026-10-20', '07:58', 'Tepat Waktu', '14:40', 'Pulang', 5315],
  ['mut123', '2026-10-20', '07:35', 'Tepat Waktu', null, null, 5314],
  ['indra123', '2026-10-20', '07:25', 'Tepat Waktu', null, null, 5308],
  ['tami123', '2026-10-20', '07:04', 'Tepat Waktu', '16:02', 'Pulang', 5315],
  ['nasty123', '2026-10-20', '07:01', 'Tepat Waktu', null, null, 5316],
  ['lala123', '2026-10-20', '06:58', 'Tepat Waktu', null, null, 5315],
  ['rifa123', '2026-10-20', '06:49', 'Tepat Waktu', null, null, 5315],

  // 19/10/2026
  ['tun123', '2026-10-19', '08:50', 'Tepat Waktu', null, null, 5305],
  ['ririn123', '2026-10-19', '07:16', 'Tepat Waktu', null, null, 5317],
  ['fitri123', '2026-10-19', '07:09', 'Tepat Waktu', '14:31', 'Pulang', 5317],
  ['indra123', '2026-10-19', '06:58', 'Tepat Waktu', null, null, 5316],
  ['lala123', '2026-10-19', '06:58', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-10-19', '06:58', 'Tepat Waktu', null, null, 5319],
  ['tami123', '2026-10-19', '06:45', 'Tepat Waktu', '16:34', 'Pulang', 5315],

  // 17/10/2026
  ['mut123', '2026-10-17', '07:24', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-10-17', '07:02', 'Tepat Waktu', null, null, 5315],
  ['nasty123', '2026-10-17', '07:01', 'Tepat Waktu', null, null, 5319],
  ['tami123', '2026-10-17', '06:59', 'Tepat Waktu', '15:18', 'Pulang', 5316],
  ['fitri123', '2026-10-17', '06:51', 'Tepat Waktu', null, null, 5314],
  ['tun123', '2026-10-17', '06:49', 'Tepat Waktu', '14:03', 'Pulang', 5317],
  ['lala123', '2026-10-17', '06:46', 'Tepat Waktu', null, null, 5317],

  // 16/10/2026
  ['indra123', '2026-10-16', '08:35', 'Tepat Waktu', null, null, 5321],
  ['tun123', '2026-10-16', '07:28', 'Tepat Waktu', null, null, 5322],
  ['ririn123', '2026-10-16', '07:27', 'Tepat Waktu', '18:04', 'Pulang', 5316],
  ['fitri123', '2026-10-16', '07:05', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-10-16', '07:05', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-10-16', '07:01', 'Tepat Waktu', '12:07', 'Pulang', 5317],
  ['nasty123', '2026-10-16', '06:56', 'Tepat Waktu', null, null, 5322],
  ['rifa123', '2026-10-16', '06:29', 'Tepat Waktu', null, null, 5317],

  // 15/10/2026
  ['fitri123', '2026-10-15', '07:56', 'Tepat Waktu', null, null, 5322],
  ['tun123', '2026-10-15', '07:02', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-10-15', '07:02', 'Tepat Waktu', null, null, 5317],
  ['rifa123', '2026-10-15', '07:00', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-15', '06:58', 'Tepat Waktu', null, null, 5316],
  ['mut123', '2026-10-15', '06:51', 'Tepat Waktu', null, null, 5317],

  // 14/10/2026
  ['nasty123', '2026-10-14', '07:10', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-10-14', '07:06', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-10-14', '07:05', 'Tepat Waktu', null, null, 5324],
  ['muyas123', '2026-10-14', '07:05', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-10-14', '07:02', 'Tepat Waktu', null, null, 5317],
  ['lala123', '2026-10-14', '06:58', 'Tepat Waktu', null, null, 5318],
  ['tami123', '2026-10-14', '06:57', 'Tepat Waktu', '15:33', 'Pulang', 5318],
  ['rifa123', '2026-10-14', '06:54', 'Tepat Waktu', null, null, 5317],
  ['indra123', '2026-10-14', '06:53', 'Tepat Waktu', null, null, 5317],

  // 13/10/2026
  ['ifa123', '2026-10-13', '08:04', 'Tepat Waktu', null, null, 5317],
  ['indra123', '2026-10-13', '07:43', 'Tepat Waktu', null, null, 5310],
  ['fitri123', '2026-10-13', '07:07', 'Tepat Waktu', '20:17', 'Pulang', 5319],
  ['mut123', '2026-10-13', '07:04', 'Tepat Waktu', '15:59', 'Pulang', 5317],
  ['tun123', '2026-10-13', '07:02', 'Tepat Waktu', '18:38', 'Pulang', 5317],
  ['rifa123', '2026-10-13', '07:02', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-10-13', '07:00', 'Tepat Waktu', null, null, 5316],
  ['nasty123', '2026-10-13', '06:58', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-10-13', '06:57', 'Tepat Waktu', '15:08', 'Pulang', 5316],
  ['lala123', '2026-10-13', '06:48', 'Tepat Waktu', null, null, 5316],

  // 12/10/2026
  ['tun123', '2026-10-12', '08:46', 'Tepat Waktu', null, null, 5313],
  ['indra123', '2026-10-12', '08:28', 'Tepat Waktu', null, null, 5309],
  ['fitri123', '2026-10-12', '07:22', 'Tepat Waktu', '15:22', 'Pulang', 5321],
  ['mut123', '2026-10-12', '07:10', 'Tepat Waktu', '16:13', 'Pulang', 5266],
  ['lala123', '2026-10-12', '07:05', 'Tepat Waktu', null, null, 5316],
  ['muyas123', '2026-10-12', '07:04', 'Tepat Waktu', null, null, 5317],
  ['nasty123', '2026-10-12', '07:04', 'Tepat Waktu', null, null, 5317],
  ['sri123', '2026-10-12', '07:00', 'Tepat Waktu', null, null, 5316],
  ['tami123', '2026-10-12', '06:57', 'Tepat Waktu', '18:44', 'Pulang', 5316],
  ['ririn123', '2026-10-12', '06:57', 'Tepat Waktu', '14:50', 'Pulang', 5316],
  ['ifa123', '2026-10-12', '06:37', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-10-12', '06:33', 'Tepat Waktu', null, null, 5317],

  // 10/10/2026
  ['mut123', '2026-10-10', '07:11', 'Tepat Waktu', null, null, 8478],
  ['nasty123', '2026-10-10', '07:02', 'Tepat Waktu', null, null, 5317],
  ['lala123', '2026-10-10', '07:01', 'Tepat Waktu', null, null, 5317],
  ['indra123', '2026-10-10', '07:01', 'Tepat Waktu', null, null, 5316],
  ['muyas123', '2026-10-10', '07:00', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-10-10', '06:59', 'Tepat Waktu', '16:00', 'Pulang', 5317],
  ['rifa123', '2026-10-10', '06:55', 'Tepat Waktu', null, null, 5317],
  ['sri123', '2026-10-10', '06:53', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-10-10', '06:52', 'Tepat Waktu', null, null, 5317],
  ['fitri123', '2026-10-10', '06:25', 'Tepat Waktu', '14:41', 'Pulang', 5317],

  // 09/10/2026
  ['mut123', '2026-10-09', '07:17', 'Tepat Waktu', null, null, 5316],
  ['tun123', '2026-10-09', '07:03', 'Tepat Waktu', '11:41', 'Pulang', 5317],
  ['fitri123', '2026-10-09', '07:00', 'Tepat Waktu', '17:03', 'Pulang', 5317],
  ['muyas123', '2026-10-09', '07:00', 'Tepat Waktu', null, null, 5316],
  ['nasty123', '2026-10-09', '07:00', 'Tepat Waktu', null, null, 5315],
  ['ririn123', '2026-10-09', '06:53', 'Tepat Waktu', '11:42', 'Pulang', 5314],
  ['tami123', '2026-10-09', '06:53', 'Tepat Waktu', '12:15', 'Pulang', 5317],
  ['lala123', '2026-10-09', '06:30', 'Tepat Waktu', null, null, 5321],
  ['sri123', '2026-10-09', '05:51', 'Tepat Waktu', null, null, 1513],

  // 08/10/2026
  ['sri123', '2026-10-08', '14:56', 'Terlambat', null, null, 5315],
  ['mut123', '2026-10-08', '07:23', 'Tepat Waktu', '15:32', 'Pulang', 5315],
  ['indra123', '2026-10-08', '07:15', 'Tepat Waktu', null, null, 5313],
  ['ririn123', '2026-10-08', '07:14', 'Tepat Waktu', '14:54', 'Pulang', 5308],
  ['nasty123', '2026-10-08', '07:05', 'Tepat Waktu', null, null, 5316],
  ['fitri123', '2026-10-08', '07:01', 'Tepat Waktu', '17:14', 'Pulang', 5316],
  ['rifa123', '2026-10-08', '07:01', 'Tepat Waktu', null, null, 5316],
  ['lala123', '2026-10-08', '06:57', 'Tepat Waktu', null, null, 5316],
  ['tun123', '2026-10-08', '06:54', 'Tepat Waktu', '15:30', 'Pulang', 5315],
  ['tami123', '2026-10-08', '06:37', 'Tepat Waktu', '18:02', 'Pulang', 5308],
  ['muyas123', '2026-10-08', '06:24', 'Tepat Waktu', '14:54', 'Pulang', 5316],

  // 07/10/2026
  ['nasty123', '2026-10-07', '07:59', 'Tepat Waktu', null, null, 5316],
  ['indra123', '2026-10-07', '07:49', 'Tepat Waktu', null, null, 5313],
  ['lala123', '2026-10-07', '07:23', 'Tepat Waktu', null, null, 5316],
  ['muyas123', '2026-10-07', '07:10', 'Tepat Waktu', null, null, 5315],
  ['fitri123', '2026-10-07', '07:09', 'Tepat Waktu', null, null, 5316],
  ['tami123', '2026-10-07', '06:55', 'Tepat Waktu', '17:26', 'Pulang', 5316],
  ['tun123', '2026-10-07', '06:45', 'Tepat Waktu', '14:35', 'Pulang', 5317],
  ['ririn123', '2026-10-07', '06:26', 'Tepat Waktu', '17:03', 'Pulang', 5308],
  ['mut123', '2026-10-07', '06:25', 'Tepat Waktu', '15:48', 'Pulang', 5318],

  // 06/10/2026
  ['ifa123', '2026-10-06', '07:14', 'Tepat Waktu', null, null, 5316],
  ['fitri123', '2026-10-06', '07:07', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-10-06', '07:03', 'Tepat Waktu', null, null, 5316],
  ['mut123', '2026-10-06', '07:02', 'Tepat Waktu', '15:19', 'Pulang', 5317],
  ['indra123', '2026-10-06', '06:59', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-10-06', '06:51', 'Tepat Waktu', null, null, 5316],
  ['tami123', '2026-10-06', '06:50', 'Tepat Waktu', '16:11', 'Pulang', 5315],

  // 05/10/2026
  ['tun123', '2026-10-05', '07:19', 'Tepat Waktu', null, null, 5316],
  ['ririn123', '2026-10-05', '07:15', 'Tepat Waktu', null, null, 5308],
  ['fitri123', '2026-10-05', '07:09', 'Tepat Waktu', '16:01', 'Pulang', 5316],
  ['mut123', '2026-10-05', '07:06', 'Tepat Waktu', null, null, 5315],
  ['nasty123', '2026-10-05', '07:04', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-10-05', '07:00', 'Tepat Waktu', '15:51', 'Pulang', 5308],
  ['lala123', '2026-10-05', '06:49', 'Tepat Waktu', null, null, 5316],
  ['ifa123', '2026-10-05', '06:34', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-10-05', '06:30', 'Tepat Waktu', null, null, 5316],

  // 03/10/2026
  ['tun123', '2026-10-03', '07:48', 'Tepat Waktu', null, null, 5315],
  ['sri123', '2026-10-03', '07:14', 'Tepat Waktu', null, null, 5316],
  ['rifa123', '2026-10-03', '07:13', 'Tepat Waktu', null, null, 5326],
  ['ririn123', '2026-10-03', '07:09', 'Tepat Waktu', null, null, 5308],
  ['indra123', '2026-10-03', '07:05', 'Tepat Waktu', null, null, 5316],
  ['ifa123', '2026-10-03', '07:02', 'Tepat Waktu', null, null, 5316],
  ['mut123', '2026-10-03', '07:00', 'Tepat Waktu', null, null, 5316],
  ['fitri123', '2026-10-03', '06:57', 'Tepat Waktu', null, null, 5315],
  ['tami123', '2026-10-03', '06:53', 'Tepat Waktu', '15:40', 'Pulang', 5308],
  ['lala123', '2026-10-03', '06:34', 'Tepat Waktu', null, null, 5326],

  // 02/10/2026
  ['sri123', '2026-10-02', '07:59', 'Tepat Waktu', null, null, 5309],
  ['indra123', '2026-10-02', '07:39', 'Tepat Waktu', null, null, 5311],
  ['mut123', '2026-10-02', '07:15', 'Tepat Waktu', null, null, 5315],
  ['fitri123', '2026-10-02', '07:15', 'Tepat Waktu', '11:51', 'Pulang', 5309],
  ['nasty123', '2026-10-02', '07:08', 'Tepat Waktu', null, null, 5308],
  ['ifa123', '2026-10-02', '07:04', 'Tepat Waktu', null, null, 5308],
  ['muyas123', '2026-10-02', '07:00', 'Tepat Waktu', null, null, 5308],
  ['rifa123', '2026-10-02', '06:59', 'Tepat Waktu', null, null, 5308],
  ['ririn123', '2026-10-02', '06:55', 'Tepat Waktu', null, null, 5309],
  ['tun123', '2026-10-02', '06:49', 'Tepat Waktu', '12:58', 'Pulang', 5310],
  ['tami123', '2026-10-02', '06:21', 'Tepat Waktu', null, null, 5308],

  // 01/10/2026
  ['tun123', '2026-10-01', '17:47', 'Terlambat', null, null, 9846],
  ['fitri123', '2026-10-01', '15:57', 'Terlambat', '20:43', 'Pulang', 6742],
  ['tami123', '2026-10-01', '15:51', 'Terlambat', '15:51', 'Pulang', 12667],
  ['rifa123', '2026-10-01', '12:41', 'Terlambat', null, null, 5309],
  ['mut123', '2026-10-01', '12:39', 'Terlambat', null, null, 8472],
  ['sri123', '2026-10-01', '12:37', 'Terlambat', null, null, 1511],

  // 30/09/2026
  ['mut123', '2026-09-30', '07:44', 'Tepat Waktu', '15:27', 'Pulang', 5307],
  ['fitri123', '2026-09-30', '07:15', 'Tepat Waktu', null, null, 5317],
  ['muyas123', '2026-09-30', '07:09', 'Tepat Waktu', null, null, 5308],
  ['indra123', '2026-09-30', '07:07', 'Tepat Waktu', null, null, 5308],
  ['ifa123', '2026-09-30', '07:01', 'Tepat Waktu', null, null, 5309],
  ['nasty123', '2026-09-30', '07:01', 'Tepat Waktu', null, null, 5307],
  ['tami123', '2026-09-30', '06:51', 'Tepat Waktu', '17:01', 'Pulang', 5308],
  ['ririn123', '2026-09-30', '06:24', 'Tepat Waktu', null, null, 5309],

  // 29/09/2026
  ['ifa123', '2026-09-29', '08:13', 'Tepat Waktu', null, null, 5307],
  ['mut123', '2026-09-29', '07:27', 'Tepat Waktu', '15:27', 'Pulang', 5313],
  ['indra123', '2026-09-29', '07:14', 'Tepat Waktu', null, null, 5311],
  ['fitri123', '2026-09-29', '07:13', 'Tepat Waktu', null, null, 5310],
  ['rifa123', '2026-09-29', '07:06', 'Tepat Waktu', null, null, 5312],
  ['tun123', '2026-09-29', '07:00', 'Tepat Waktu', '15:00', 'Pulang', 5308],
  ['tami123', '2026-09-29', '06:56', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-09-29', '06:28', 'Tepat Waktu', null, null, 5308],

  // 28/09/2026
  ['lala123', '2026-09-28', '09:46', 'Terlambat', null, null, 5306],
  ['sri123', '2026-09-28', '08:06', 'Tepat Waktu', null, null, 5309],
  ['mut123', '2026-09-28', '07:13', 'Tepat Waktu', '16:14', 'Pulang', 5325],
  ['fitri123', '2026-09-28', '07:13', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-09-28', '07:02', 'Tepat Waktu', null, null, 5308],
  ['nasty123', '2026-09-28', '07:01', 'Tepat Waktu', null, null, 5308],
  ['tami123', '2026-09-28', '06:53', 'Tepat Waktu', '15:37', 'Pulang', 5305],
  ['ririn123', '2026-09-28', '06:51', 'Tepat Waktu', null, null, 5308],
  ['tun123', '2026-09-28', '06:50', 'Tepat Waktu', '16:27', 'Pulang', 5308],
  ['indra123', '2026-09-28', '06:30', 'Tepat Waktu', null, null, 5309],
  ['rifa123', '2026-09-28', '06:30', 'Tepat Waktu', null, null, 5308],

  // 26/09/2026
  ['tun123', '2026-09-26', '08:29', 'Tepat Waktu', '17:56', 'Pulang', 5308],
  ['lala123', '2026-09-26', '08:24', 'Tepat Waktu', null, null, 5304],
  ['rifa123', '2026-09-26', '07:23', 'Tepat Waktu', null, null, 5309],
  ['ifa123', '2026-09-26', '07:22', 'Tepat Waktu', null, null, 5317],
  ['mut123', '2026-09-26', '07:15', 'Tepat Waktu', null, null, 5309],
  ['indra123', '2026-09-26', '07:08', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-09-26', '07:00', 'Tepat Waktu', '15:49', 'Pulang', 5305],
  ['sri123', '2026-09-26', '06:58', 'Tepat Waktu', null, null, 5307],
  ['fitri123', '2026-09-26', '06:34', 'Tepat Waktu', null, null, 5309],

  // 25/09/2026
  ['indra123', '2026-09-25', '07:23', 'Tepat Waktu', null, null, 5308],
  ['sri123', '2026-09-25', '07:16', 'Tepat Waktu', null, null, 5308],
  ['ifa123', '2026-09-25', '07:15', 'Tepat Waktu', null, null, 5309],
  ['fitri123', '2026-09-25', '07:09', 'Tepat Waktu', '12:38', 'Pulang', 5308],
  ['lala123', '2026-09-25', '07:02', 'Tepat Waktu', '14:30', 'Pulang', 5305],
  ['ririn123', '2026-09-25', '07:02', 'Tepat Waktu', null, null, 5308],
  ['rifa123', '2026-09-25', '07:02', 'Tepat Waktu', null, null, 5308],
  ['tami123', '2026-09-25', '07:00', 'Tepat Waktu', '13:13', 'Pulang', 5306],
  ['tun123', '2026-09-25', '06:57', 'Tepat Waktu', '13:13', 'Pulang', 5308],
  ['muyas123', '2026-09-25', '06:57', 'Tepat Waktu', '14:31', 'Pulang', 5308],
  ['mut123', '2026-09-25', '06:57', 'Tepat Waktu', '13:53', 'Pulang', 5309],
  ['nasty123', '2026-09-25', '06:56', 'Tepat Waktu', null, null, 5308],

  // 24/09/2026
  ['sri123', '2026-09-24', '15:22', 'Terlambat', '15:22', 'Pulang', 1513],
  ['tun123', '2026-09-24', '14:52', 'Terlambat', null, null, 9848],
  ['lala123', '2026-09-24', '08:27', 'Tepat Waktu', null, null, 5305],
  ['ifa123', '2026-09-24', '07:15', 'Tepat Waktu', null, null, 5327],
  ['fitri123', '2026-09-24', '07:04', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-24', '07:02', 'Tepat Waktu', '15:03', 'Pulang', 5305],
  ['indra123', '2026-09-24', '07:02', 'Tepat Waktu', null, null, 5314],
  ['ririn123', '2026-09-24', '07:01', 'Tepat Waktu', '15:00', 'Pulang', 5305],
  ['muyas123', '2026-09-24', '06:59', 'Tepat Waktu', null, null, 5318],
  ['nasty123', '2026-09-24', '06:57', 'Tepat Waktu', null, null, 5306],
  ['mut123', '2026-09-24', '06:55', 'Tepat Waktu', '16:13', 'Pulang', 5305],

  // 23/09/2026
  ['nasty123', '2026-09-23', '07:15', 'Tepat Waktu', null, null, 5304],
  ['ifa123', '2026-09-23', '07:14', 'Tepat Waktu', null, null, 5305],
  ['fitri123', '2026-09-23', '07:08', 'Tepat Waktu', '14:41', 'Pulang', 5320],
  ['indra123', '2026-09-23', '07:07', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-23', '07:05', 'Tepat Waktu', null, null, 5323],
  ['lala123', '2026-09-23', '07:00', 'Tepat Waktu', null, null, 5305],
  ['mut123', '2026-09-23', '07:00', 'Tepat Waktu', '14:51', 'Pulang', 5309],
  ['rifa123', '2026-09-23', '06:59', 'Tepat Waktu', null, null, 5305],
  ['muyas123', '2026-09-23', '06:58', 'Tepat Waktu', null, null, 5305],
  ['sri123', '2026-09-23', '06:55', 'Tepat Waktu', null, null, 5305],
  ['tun123', '2026-09-23', '06:47', 'Tepat Waktu', '16:19', 'Pulang', 5305],

  // 22/09/2026
  ['mut123', '2026-09-22', '15:22', 'Terlambat', '15:23', 'Pulang', 8471],
  ['fitri123', '2026-09-22', '07:16', 'Tepat Waktu', '14:43', 'Pulang', 5305],
  ['nasty123', '2026-09-22', '06:52', 'Tepat Waktu', null, null, 5305],
  ['tun123', '2026-09-22', '06:52', 'Tepat Waktu', null, null, 5306],
  ['ifa123', '2026-09-22', '06:51', 'Tepat Waktu', null, null, 5305],
  ['lala123', '2026-09-22', '06:45', 'Tepat Waktu', null, null, 5303],
  ['indra123', '2026-09-22', '06:44', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-22', '06:40', 'Tepat Waktu', '21:10', 'Pulang', 5308],
  ['rifa123', '2026-09-22', '06:36', 'Tepat Waktu', null, null, 5306],
  ['muyas123', '2026-09-22', '06:33', 'Tepat Waktu', null, null, 5305],

  // 21/09/2026
  ['indra123', '2026-09-21', '07:46', 'Tepat Waktu', null, null, 5314],
  ['lala123', '2026-09-21', '07:30', 'Tepat Waktu', null, null, 5326],
  ['nasty123', '2026-09-21', '07:15', 'Tepat Waktu', null, null, 5305],
  ['ririn123', '2026-09-21', '07:11', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-21', '07:01', 'Tepat Waktu', '16:20', 'Pulang', 5306],
  ['muyas123', '2026-09-21', '07:01', 'Tepat Waktu', null, null, 5305],
  ['sri123', '2026-09-21', '07:01', 'Tepat Waktu', null, null, 5305],
  ['fitri123', '2026-09-21', '07:01', 'Tepat Waktu', '17:21', 'Pulang', 5304],
  ['mut123', '2026-09-21', '07:01', 'Tepat Waktu', '15:03', 'Pulang', 5306],
  ['rifa123', '2026-09-21', '06:47', 'Tepat Waktu', null, null, 5305],
  ['tun123', '2026-09-21', '06:45', 'Tepat Waktu', null, null, 5307],
  ['ifa123', '2026-09-21', '06:39', 'Tepat Waktu', null, null, 5316],

  // 19/09/2026
  ['tun123', '2026-09-19', '08:02', 'Tepat Waktu', '15:34', 'Pulang', 5305],
  ['sri123', '2026-09-19', '07:28', 'Tepat Waktu', null, null, 5305],
  ['mut123', '2026-09-19', '07:14', 'Tepat Waktu', '13:43', 'Pulang', 5308],
  ['ifa123', '2026-09-19', '07:09', 'Tepat Waktu', null, null, 5305],
  ['ririn123', '2026-09-19', '07:08', 'Tepat Waktu', '19:17', 'Pulang', 5313],
  ['indra123', '2026-09-19', '07:08', 'Tepat Waktu', null, null, 5305],
  ['muyas123', '2026-09-19', '07:07', 'Tepat Waktu', null, null, 5306],
  ['nasty123', '2026-09-19', '07:00', 'Tepat Waktu', null, null, 5304],
  ['fitri123', '2026-09-19', '07:00', 'Tepat Waktu', '13:35', 'Pulang', 5332],
  ['lala123', '2026-09-19', '06:57', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-19', '06:57', 'Tepat Waktu', '15:43', 'Pulang', 5308],
  ['rifa123', '2026-09-19', '06:55', 'Tepat Waktu', null, null, 5305],

  // 18/09/2026
  ['indra123', '2026-09-18', '07:16', 'Tepat Waktu', '13:53', 'Pulang', 5310],
  ['fitri123', '2026-09-18', '07:16', 'Tepat Waktu', '11:59', 'Pulang', 5305],
  ['mut123', '2026-09-18', '07:09', 'Tepat Waktu', null, null, 5305],
  ['rifa123', '2026-09-18', '07:07', 'Tepat Waktu', null, null, 5318],
  ['tami123', '2026-09-18', '06:56', 'Tepat Waktu', '13:35', 'Pulang', 5309],
  ['ririn123', '2026-09-18', '06:56', 'Tepat Waktu', '15:41', 'Pulang', 5311],
  ['lala123', '2026-09-18', '06:53', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-09-18', '06:51', 'Tepat Waktu', null, null, 5313],
  ['tun123', '2026-09-18', '06:27', 'Tepat Waktu', '13:16', 'Pulang', 5315],

  // 17/09/2026
  ['nasty123', '2026-09-17', '07:23', 'Tepat Waktu', null, null, 5305],
  ['indra123', '2026-09-17', '07:08', 'Tepat Waktu', null, null, 5312],
  ['mut123', '2026-09-17', '07:07', 'Tepat Waktu', '15:26', 'Pulang', 5305],
  ['fitri123', '2026-09-17', '07:07', 'Tepat Waktu', '15:26', 'Pulang', 5306],
  ['tun123', '2026-09-17', '07:03', 'Tepat Waktu', '14:42', 'Pulang', 5319],
  ['ifa123', '2026-09-17', '07:00', 'Tepat Waktu', null, null, 5305],
  ['rifa123', '2026-09-17', '07:00', 'Tepat Waktu', '14:05', 'Pulang', 5305],
  ['muyas123', '2026-09-17', '06:58', 'Tepat Waktu', null, null, 5307],
  ['tami123', '2026-09-17', '06:56', 'Tepat Waktu', null, null, 5305],

  // 16/09/2026
  ['indra123', '2026-09-16', '07:18', 'Tepat Waktu', null, null, 5308],
  ['lala123', '2026-09-16', '07:09', 'Tepat Waktu', null, null, 5305],
  ['sri123', '2026-09-16', '07:08', 'Tepat Waktu', null, null, 5305],
  ['muyas123', '2026-09-16', '07:07', 'Tepat Waktu', null, null, 5305],
  ['mut123', '2026-09-16', '07:05', 'Tepat Waktu', '15:12', 'Pulang', 5309],
  ['ririn123', '2026-09-16', '07:05', 'Tepat Waktu', '17:31', 'Pulang', 5305],
  ['ifa123', '2026-09-16', '07:04', 'Tepat Waktu', null, null, 5305],
  ['fitri123', '2026-09-16', '07:04', 'Tepat Waktu', '14:56', 'Pulang', 5324],
  ['tun123', '2026-09-16', '07:04', 'Tepat Waktu', '19:29', 'Pulang', 5312],
  ['rifa123', '2026-09-16', '07:03', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-16', '06:54', 'Tepat Waktu', null, null, 5305],

  // 15/09/2026
  ['ifa123', '2026-09-15', '07:14', 'Tepat Waktu', null, null, 5304],
  ['mut123', '2026-09-15', '07:14', 'Tepat Waktu', '15:01', 'Pulang', 5305],
  ['ririn123', '2026-09-15', '07:13', 'Tepat Waktu', '17:07', 'Pulang', 5306],
  ['fitri123', '2026-09-15', '07:06', 'Tepat Waktu', null, null, 5305],
  ['indra123', '2026-09-15', '07:06', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-09-15', '07:06', 'Tepat Waktu', null, null, 5329],
  ['rifa123', '2026-09-15', '06:56', 'Tepat Waktu', null, null, 5307],
  ['lala123', '2026-09-15', '06:53', 'Tepat Waktu', null, null, 5310],
  ['tami123', '2026-09-15', '06:50', 'Tepat Waktu', '16:25', 'Pulang', 5305],
  ['nasty123', '2026-09-15', '06:26', 'Tepat Waktu', null, null, 5307],
  ['tun123', '2026-09-15', '06:25', 'Tepat Waktu', '17:07', 'Pulang', 5305],

  // 14/09/2026
  ['sri123', '2026-09-14', '11:50', 'Terlambat', null, null, 8263],
  ['ifa123', '2026-09-14', '09:05', 'Terlambat', null, null, 5305],
  ['fitri123', '2026-09-14', '07:55', 'Tepat Waktu', '14:55', 'Pulang', 5304],
  ['indra123', '2026-09-14', '07:49', 'Tepat Waktu', null, null, 5308],
  ['ririn123', '2026-09-14', '07:09', 'Tepat Waktu', '15:09', 'Pulang', 5322],
  ['muyas123', '2026-09-14', '07:03', 'Tepat Waktu', null, null, 5307],
  ['mut123', '2026-09-14', '07:02', 'Tepat Waktu', '16:03', 'Pulang', 5305],
  ['tun123', '2026-09-14', '07:02', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-14', '06:59', 'Tepat Waktu', '15:36', 'Pulang', 5305],
  ['nasty123', '2026-09-14', '06:59', 'Tepat Waktu', null, null, 5306],
  ['lala123', '2026-09-14', '06:58', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-09-14', '06:27', 'Tepat Waktu', null, null, 5305],

  // 12/09/2026
  ['tun123', '2026-09-12', '07:27', 'Tepat Waktu', null, null, 5305],
  ['tami123', '2026-09-12', '07:16', 'Tepat Waktu', null, null, 5306],
  ['mut123', '2026-09-12', '07:11', 'Tepat Waktu', null, null, 506],
  ['nasty123', '2026-09-12', '07:09', 'Tepat Waktu', null, null, 5323],
  ['rifa123', '2026-09-12', '07:07', 'Tepat Waktu', null, null, 5305],
  ['muyas123', '2026-09-12', '07:00', 'Tepat Waktu', null, null, 5305],
  ['indra123', '2026-09-12', '07:00', 'Tepat Waktu', null, null, 5305],
  ['fitri123', '2026-09-12', '06:34', 'Tepat Waktu', '14:38', 'Pulang', 5306],

  // 11/09/2026
  ['sri123', '2026-09-11', '14:20', 'Terlambat', '14:20', 'Pulang', 8198],
  ['fitri123', '2026-09-11', '07:16', 'Tepat Waktu', '14:43', 'Pulang', 5315],
  ['nasty123', '2026-09-11', '07:08', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-09-11', '07:07', 'Tepat Waktu', '13:10', 'Pulang', 5311],
  ['rifa123', '2026-09-11', '07:05', 'Tepat Waktu', '14:22', 'Pulang', 5309],
  ['ifa123', '2026-09-11', '07:05', 'Tepat Waktu', '14:23', 'Pulang', 5316],
  ['muyas123', '2026-09-11', '07:04', 'Tepat Waktu', null, null, 5310],
  ['indra123', '2026-09-11', '07:02', 'Tepat Waktu', null, null, 5314],
  ['tami123', '2026-09-11', '07:00', 'Tepat Waktu', '13:01', 'Pulang', 5304],
  ['lala123', '2026-09-11', '06:56', 'Tepat Waktu', null, null, 5317],
  ['tun123', '2026-09-11', '06:47', 'Tepat Waktu', '14:16', 'Pulang', 5309],

  // 10/09/2026
  ['sri123', '2026-09-10', '07:36', 'Tepat Waktu', null, null, 5325],
  ['ifa123', '2026-09-10', '07:35', 'Tepat Waktu', null, null, 5315],
  ['ririn123', '2026-09-10', '07:18', 'Tepat Waktu', null, null, 5324],
  ['indra123', '2026-09-10', '07:16', 'Tepat Waktu', null, null, 5316],
  ['nasty123', '2026-09-10', '07:14', 'Tepat Waktu', null, null, 5328],
  ['fitri123', '2026-09-10', '07:09', 'Tepat Waktu', '17:02', 'Pulang', 5323],
  ['tun123', '2026-09-10', '07:02', 'Tepat Waktu', '14:32', 'Pulang', 5320],
  ['mut123', '2026-09-10', '06:59', 'Tepat Waktu', '15:09', 'Pulang', 5342],
  ['rifa123', '2026-09-10', '06:57', 'Tepat Waktu', null, null, 5326],
  ['lala123', '2026-09-10', '06:56', 'Tepat Waktu', null, null, 5308],
  ['tami123', '2026-09-10', '06:46', 'Tepat Waktu', '15:18', 'Pulang', 5326],
  ['muyas123', '2026-09-10', '06:34', 'Tepat Waktu', null, null, 5321],

  // 09/09/2026
  ['sri123', '2026-09-09', '09:48', 'Terlambat', null, null, 597],
  ['nasty123', '2026-09-09', '07:27', 'Tepat Waktu', null, null, 5312],
  ['indra123', '2026-09-09', '07:21', 'Tepat Waktu', null, null, 5327],
  ['ifa123', '2026-09-09', '07:17', 'Tepat Waktu', null, null, 5326],
  ['rifa123', '2026-09-09', '07:15', 'Tepat Waktu', null, null, 5326],
  ['muyas123', '2026-09-09', '07:11', 'Tepat Waktu', null, null, 5318],
  ['fitri123', '2026-09-09', '07:09', 'Tepat Waktu', '15:49', 'Pulang', 5328],
  ['tami123', '2026-09-09', '06:59', 'Tepat Waktu', '15:45', 'Pulang', 5304],
  ['mut123', '2026-09-09', '06:58', 'Tepat Waktu', '15:37', 'Pulang', 5327],
  ['lala123', '2026-09-09', '06:58', 'Tepat Waktu', null, null, 5325],
  ['tun123', '2026-09-09', '06:53', 'Tepat Waktu', null, null, 5328],
  ['ririn123', '2026-09-09', '06:53', 'Tepat Waktu', '17:40', 'Pulang', 5307],

  // 08/09/2026
  ['indra123', '2026-09-08', '08:02', 'Tepat Waktu', null, null, 5320],
  ['sri123', '2026-09-08', '07:48', 'Tepat Waktu', null, null, 5309],
  ['nasty123', '2026-09-08', '07:45', 'Tepat Waktu', '14:08', 'Pulang', 5322],
  ['muyas123', '2026-09-08', '07:22', 'Tepat Waktu', null, null, 5324],
  ['ririn123', '2026-09-08', '07:22', 'Tepat Waktu', null, null, 5326],
  ['mut123', '2026-09-08', '07:21', 'Tepat Waktu', '15:35', 'Pulang', 5328],
  ['lala123', '2026-09-08', '07:12', 'Tepat Waktu', null, null, 5328],
  ['fitri123', '2026-09-08', '07:09', 'Tepat Waktu', '16:11', 'Pulang', 5327],
  ['tami123', '2026-09-08', '07:00', 'Tepat Waktu', '15:10', 'Pulang', 5304],
  ['rifa123', '2026-09-08', '06:54', 'Tepat Waktu', null, null, 5323],
  ['tun123', '2026-09-08', '06:37', 'Tepat Waktu', '20:07', 'Pulang', 5327],

  // 07/09/2026
  ['indra123', '2026-09-07', '07:46', 'Tepat Waktu', null, null, 5306],
  ['fitri123', '2026-09-07', '07:39', 'Tepat Waktu', '15:05', 'Pulang', 5328],
  ['ririn123', '2026-09-07', '07:12', 'Tepat Waktu', null, null, 5322],
  ['muyas123', '2026-09-07', '07:08', 'Tepat Waktu', null, null, 5321],
  ['nasty123', '2026-09-07', '07:06', 'Tepat Waktu', null, null, 5324],
  ['mut123', '2026-09-07', '07:01', 'Tepat Waktu', null, null, 5328],
  ['tami123', '2026-09-07', '06:56', 'Tepat Waktu', '15:46', 'Pulang', 5304],
  ['tun123', '2026-09-07', '06:47', 'Tepat Waktu', null, null, 5328],
  ['ifa123', '2026-09-07', '06:33', 'Tepat Waktu', null, null, 5322],
  ['rifa123', '2026-09-07', '06:32', 'Tepat Waktu', null, null, 5327],

  // 05/09/2026
  ['mut123', '2026-09-05', '07:24', 'Tepat Waktu', null, null, 8460],
  ['tun123', '2026-09-05', '07:19', 'Tepat Waktu', '19:55', 'Pulang', 5322],
  ['ririn123', '2026-09-05', '07:16', 'Tepat Waktu', null, null, 5313],
  ['nasty123', '2026-09-05', '07:10', 'Tepat Waktu', null, null, 5326],
  ['muyas123', '2026-09-05', '07:06', 'Tepat Waktu', null, null, 5315],
  ['lala123', '2026-09-05', '07:01', 'Tepat Waktu', null, null, 5304],
  ['tami123', '2026-09-05', '07:01', 'Tepat Waktu', '15:45', 'Pulang', 5328],
  ['fitri123', '2026-09-05', '06:59', 'Tepat Waktu', '15:14', 'Pulang', 5328],
  ['rifa123', '2026-09-05', '06:56', 'Tepat Waktu', null, null, 5319],

  // 04/09/2026
  ['sri123', '2026-09-04', '07:42', 'Tepat Waktu', '12:24', 'Pulang', 5328],
  ['rifa123', '2026-09-04', '07:21', 'Tepat Waktu', '12:24', 'Pulang', 5327],
  ['mut123', '2026-09-04', '07:11', 'Tepat Waktu', '13:43', 'Pulang', 5323],
  ['ririn123', '2026-09-04', '07:11', 'Tepat Waktu', '12:12', 'Pulang', 5310],
  ['indra123', '2026-09-04', '07:08', 'Tepat Waktu', null, null, 5310],
  ['tun123', '2026-09-04', '07:04', 'Tepat Waktu', '17:04', 'Pulang', 5311],
  ['fitri123', '2026-09-04', '06:58', 'Tepat Waktu', '13:18', 'Pulang', 5310],
  ['muyas123', '2026-09-04', '06:56', 'Tepat Waktu', null, null, 5312],
  ['tami123', '2026-09-04', '06:54', 'Tepat Waktu', '12:17', 'Pulang', 5310],
  ['nasty123', '2026-09-04', '06:53', 'Tepat Waktu', null, null, 5310],

  // 03/09/2026
  ['mut123', '2026-09-03', '07:26', 'Tepat Waktu', '15:29', 'Pulang', 5328],
  ['rifa123', '2026-09-03', '07:09', 'Tepat Waktu', null, null, 5309],
  ['ririn123', '2026-09-03', '07:06', 'Tepat Waktu', '16:05', 'Pulang', 5319],
  ['indra123', '2026-09-03', '07:05', 'Tepat Waktu', null, null, 5324],
  ['fitri123', '2026-09-03', '07:03', 'Tepat Waktu', '14:40', 'Pulang', 5328],
  ['ifa123', '2026-09-03', '07:02', 'Tepat Waktu', null, null, 5323],
  ['muyas123', '2026-09-03', '07:01', 'Tepat Waktu', null, null, 5319],
  ['lala123', '2026-09-03', '06:56', 'Tepat Waktu', null, null, 5314],
  ['sri123', '2026-09-03', '06:53', 'Tepat Waktu', null, null, 5311],
  ['tami123', '2026-09-03', '06:52', 'Tepat Waktu', '15:21', 'Pulang', 5328],
  ['tun123', '2026-09-03', '06:52', 'Tepat Waktu', null, null, 5322],

  // 02/09/2026
  ['ifa123', '2026-09-02', '13:36', 'Terlambat', '13:36', 'Pulang', 5153],
  ['indra123', '2026-09-02', '08:24', 'Tepat Waktu', null, null, 5308],
  ['mut123', '2026-09-02', '07:10', 'Tepat Waktu', '15:42', 'Pulang', 5305],
  ['rifa123', '2026-09-02', '07:08', 'Tepat Waktu', null, null, 5313],
  ['muyas123', '2026-09-02', '07:07', 'Tepat Waktu', null, null, 5310],
  ['lala123', '2026-09-02', '07:00', 'Tepat Waktu', null, null, 5326],
  ['nasty123', '2026-09-02', '06:59', 'Tepat Waktu', null, null, 5328],
  ['tami123', '2026-09-02', '06:55', 'Tepat Waktu', '15:09', 'Pulang', 5322],
  ['tun123', '2026-09-02', '06:49', 'Tepat Waktu', '14:37', 'Pulang', 5305],
  ['ririn123', '2026-09-02', '06:31', 'Tepat Waktu', '21:00', 'Pulang', 5314],

  // 01/09/2026
  ['rifa123', '2026-09-01', '07:30', 'Tepat Waktu', null, null, 5319],
  ['fitri123', '2026-09-01', '07:18', 'Tepat Waktu', '07:19', 'Pulang', 5319],
  ['ifa123', '2026-09-01', '07:12', 'Tepat Waktu', '15:00', 'Pulang', 5319],
  ['mut123', '2026-09-01', '07:06', 'Tepat Waktu', '15:04', 'Pulang', 5320],
  ['nasty123', '2026-09-01', '07:02', 'Tepat Waktu', '15:01', 'Pulang', 5319],
  ['muyas123', '2026-09-01', '07:01', 'Tepat Waktu', '15:04', 'Pulang', 5320],
  ['lala123', '2026-09-01', '06:59', 'Tepat Waktu', '15:00', 'Pulang', 5319],
  ['tami123', '2026-09-01', '06:58', 'Tepat Waktu', '15:31', 'Pulang', 5318],
  ['tun123', '2026-09-01', '06:32', 'Tepat Waktu', '15:00', 'Pulang', 5320],

  // 31/08/2026
  ['tun123', '2026-08-31', '20:13', 'Terlambat', '20:13', 'Pulang', 9845],
  ['fitri123', '2026-08-31', '19:48', 'Terlambat', '19:48', 'Pulang', 6751],
  ['mut123', '2026-08-31', '19:47', 'Terlambat', null, null, 8476],
  ['nasty123', '2026-08-31', '19:34', 'Terlambat', '19:34', 'Pulang', 5534],
  ['muyas123', '2026-08-31', '19:13', 'Terlambat', null, null, 8812],
  ['tami123', '2026-08-31', '19:02', 'Terlambat', '19:02', 'Pulang', 12665],
  ['ifa123', '2026-08-31', '19:00', 'Terlambat', null, null, 3258],
  ['sri123', '2026-08-31', '18:58', 'Terlambat', '18:59', 'Pulang', 1513],

  // 29/08/2026
  ['tun123', '2026-08-29', '07:28', 'Tepat Waktu', '15:04', 'Pulang', 5323],
  ['mut123', '2026-08-29', '07:24', 'Tepat Waktu', null, null, 5320],
  ['ririn123', '2026-08-29', '07:24', 'Tepat Waktu', '16:45', 'Pulang', 5316],
  ['lala123', '2026-08-29', '07:17', 'Tepat Waktu', null, null, 5325],
  ['tami123', '2026-08-29', '07:09', 'Tepat Waktu', '21:54', 'Pulang', 5322],
  ['rifa123', '2026-08-29', '07:01', 'Tepat Waktu', null, null, 5319],
  ['nasty123', '2026-08-29', '06:59', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-08-29', '06:57', 'Tepat Waktu', null, null, 5319],
  ['fitri123', '2026-08-29', '06:41', 'Tepat Waktu', '16:23', 'Pulang', 5320],

  // 28/08/2026
  ['sri123', '2026-08-28', '09:00', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-08-28', '07:17', 'Tepat Waktu', null, null, 5315],
  ['ifa123', '2026-08-28', '07:12', 'Tepat Waktu', null, null, 5319],
  ['indra123', '2026-08-28', '07:07', 'Tepat Waktu', null, null, 5318],
  ['mut123', '2026-08-28', '07:04', 'Tepat Waktu', null, null, 5319],
  ['lala123', '2026-08-28', '06:58', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-28', '06:58', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-08-28', '06:54', 'Tepat Waktu', null, null, 5319],
  ['tun123', '2026-08-28', '06:48', 'Tepat Waktu', '12:56', 'Pulang', 5320],
  ['tami123', '2026-08-28', '06:22', 'Tepat Waktu', '15:37', 'Pulang', 5319],
  ['ririn123', '2026-08-28', '06:22', 'Tepat Waktu', null, null, 5319],

  // 27/08/2026
  ['ririn123', '2026-08-27', '07:21', 'Tepat Waktu', '14:36', 'Pulang', 5319],
  ['ifa123', '2026-08-27', '07:20', 'Tepat Waktu', null, null, 5319],
  ['nasty123', '2026-08-27', '07:14', 'Tepat Waktu', null, null, 5320],
  ['indra123', '2026-08-27', '07:07', 'Tepat Waktu', null, null, 5320],
  ['mut123', '2026-08-27', '07:06', 'Tepat Waktu', '15:08', 'Pulang', 5319],
  ['tun123', '2026-08-27', '07:01', 'Tepat Waktu', '15:05', 'Pulang', 5320],
  ['tami123', '2026-08-27', '07:00', 'Tepat Waktu', '14:49', 'Pulang', 5319],
  ['rifa123', '2026-08-27', '06:58', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-08-27', '06:56', 'Tepat Waktu', '14:54', 'Pulang', 5318],
  ['lala123', '2026-08-27', '06:56', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-08-27', '06:30', 'Tepat Waktu', null, null, 5319],

  // 26/08/2026
  ['ifa123', '2026-08-26', '08:43', 'Tepat Waktu', null, null, 5318],
  ['nasty123', '2026-08-26', '07:23', 'Tepat Waktu', null, null, 5319],
  ['tun123', '2026-08-26', '07:09', 'Tepat Waktu', null, null, 5315],
  ['indra123', '2026-08-26', '07:08', 'Tepat Waktu', null, null, 5313],
  ['fitri123', '2026-08-26', '07:06', 'Tepat Waktu', '16:04', 'Pulang', 5320],
  ['mut123', '2026-08-26', '07:04', 'Tepat Waktu', '15:47', 'Pulang', 5323],
  ['tami123', '2026-08-26', '07:02', 'Tepat Waktu', '14:46', 'Pulang', 5319],
  ['muyas123', '2026-08-26', '06:57', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-26', '06:47', 'Tepat Waktu', null, null, 5319],
  ['ririn123', '2026-08-26', '06:31', 'Tepat Waktu', null, null, 5318],

  // 24/08/2026
  ['mut123', '2026-08-24', '07:00', 'Tepat Waktu', null, null, 2723],
  ['fitri123', '2026-08-24', '06:40', 'Tepat Waktu', '15:26', 'Pulang', 5320],
  ['ririn123', '2026-08-24', '06:39', 'Tepat Waktu', '21:26', 'Pulang', 5319],
  ['ifa123', '2026-08-24', '06:39', 'Tepat Waktu', null, null, 5319],
  ['indra123', '2026-08-24', '06:32', 'Tepat Waktu', null, null, 5319],
  ['muyas123', '2026-08-24', '06:32', 'Tepat Waktu', null, null, 5319],
  ['tun123', '2026-08-24', '06:31', 'Tepat Waktu', '16:18', 'Pulang', 5318],
  ['nasty123', '2026-08-24', '06:31', 'Tepat Waktu', null, null, 5319],
  ['tami123', '2026-08-24', '06:30', 'Tepat Waktu', '19:58', 'Pulang', 5319],
  ['lala123', '2026-08-24', '06:30', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-08-24', '06:29', 'Tepat Waktu', null, null, 5319],

  // 22/08/2026
  ['mut123', '2026-08-22', '07:16', 'Tepat Waktu', null, null, 5323],
  ['ririn123', '2026-08-22', '07:12', 'Tepat Waktu', null, null, 5319],
  ['nasty123', '2026-08-22', '07:11', 'Tepat Waktu', null, null, 5319],
  ['ifa123', '2026-08-22', '07:10', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-08-22', '07:07', 'Tepat Waktu', '16:41', 'Pulang', 5321],
  ['muyas123', '2026-08-22', '06:58', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-22', '06:55', 'Tepat Waktu', null, null, 5320],
  ['tun123', '2026-08-22', '06:53', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-08-22', '06:35', 'Tepat Waktu', '14:28', 'Pulang', 5326],
  ['lala123', '2026-08-22', '06:28', 'Tepat Waktu', null, null, 5319],

  // 21/08/2026
  ['indra123', '2026-08-21', '07:10', 'Tepat Waktu', null, null, 5320],
  ['ifa123', '2026-08-21', '07:10', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-08-21', '07:06', 'Tepat Waktu', '11:35', 'Pulang', 5325],
  ['tun123', '2026-08-21', '07:04', 'Tepat Waktu', '15:20', 'Pulang', 5319],
  ['nasty123', '2026-08-21', '07:02', 'Tepat Waktu', null, null, 5317],
  ['tami123', '2026-08-21', '07:02', 'Tepat Waktu', '12:09', 'Pulang', 5321],
  ['lala123', '2026-08-21', '07:01', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-21', '06:54', 'Tepat Waktu', null, null, 5320],
  ['muyas123', '2026-08-21', '06:34', 'Tepat Waktu', null, null, 5321],
  ['mut123', '2026-08-21', '06:34', 'Tepat Waktu', null, null, 5319],

  // 20/08/2026
  ['sri123', '2026-08-20', '17:37', 'Terlambat', '17:37', 'Pulang', 24379],
  ['mut123', '2026-08-20', '07:28', 'Tepat Waktu', '15:50', 'Pulang', 5319],
  ['lala123', '2026-08-20', '07:25', 'Tepat Waktu', null, null, 5314],
  ['nasty123', '2026-08-20', '07:20', 'Tepat Waktu', null, null, 5321],
  ['ririn123', '2026-08-20', '07:15', 'Tepat Waktu', null, null, 5319],
  ['tun123', '2026-08-20', '07:13', 'Tepat Waktu', null, null, 5322],
  ['ifa123', '2026-08-20', '07:08', 'Tepat Waktu', null, null, 5320],
  ['indra123', '2026-08-20', '07:06', 'Tepat Waktu', null, null, 5318],
  ['muyas123', '2026-08-20', '06:58', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-08-20', '06:58', 'Tepat Waktu', '15:18', 'Pulang', 5321],
  ['rifa123', '2026-08-20', '06:55', 'Tepat Waktu', null, null, 5319],
  ['fitri123', '2026-08-20', '06:54', 'Tepat Waktu', '17:07', 'Pulang', 5314],

  // 19/08/2026
  ['fitri123', '2026-08-19', '07:22', 'Tepat Waktu', null, null, 5320],
  ['lala123', '2026-08-19', '07:11', 'Tepat Waktu', null, null, 5320],
  ['ifa123', '2026-08-19', '07:04', 'Tepat Waktu', null, null, 5323],
  ['mut123', '2026-08-19', '06:55', 'Tepat Waktu', null, null, 5322],
  ['tun123', '2026-08-19', '06:47', 'Tepat Waktu', '15:50', 'Pulang', 5325],
  ['indra123', '2026-08-19', '06:41', 'Tepat Waktu', null, null, 5319],
  ['tami123', '2026-08-19', '06:40', 'Tepat Waktu', '08:38', 'Pulang', 5328],
  ['ririn123', '2026-08-19', '06:39', 'Tepat Waktu', '20:26', 'Pulang', 5325],
  ['rifa123', '2026-08-19', '06:39', 'Tepat Waktu', '20:27', 'Pulang', 5325],
  ['nasty123', '2026-08-19', '06:38', 'Tepat Waktu', null, null, 5320],
  ['muyas123', '2026-08-19', '06:37', 'Tepat Waktu', null, null, 5320],

  // 18/08/2026
  ['tun123', '2026-08-18', '15:23', 'Terlambat', '15:23', 'Pulang', 9846],
  ['mut123', '2026-08-18', '07:29', 'Tepat Waktu', null, null, 5321],
  ['nasty123', '2026-08-18', '07:25', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-08-18', '07:20', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-08-18', '07:06', 'Tepat Waktu', '19:06', 'Pulang', 5320],
  ['ifa123', '2026-08-18', '07:04', 'Tepat Waktu', null, null, 5325],
  ['muyas123', '2026-08-18', '07:03', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-08-18', '07:01', 'Tepat Waktu', '19:07', 'Pulang', 5318],
  ['ririn123', '2026-08-18', '07:01', 'Tepat Waktu', '19:07', 'Pulang', 5318],
  ['lala123', '2026-08-18', '06:58', 'Tepat Waktu', '14:50', 'Pulang', 5319],

  // 15/08/2026
  ['rifa123', '2026-08-15', '07:37', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-08-15', '07:24', 'Tepat Waktu', '14:08', 'Pulang', 5319],
  ['tami123', '2026-08-15', '07:20', 'Tepat Waktu', null, null, 5319],
  ['ririn123', '2026-08-15', '07:20', 'Tepat Waktu', null, null, 5317],
  ['ifa123', '2026-08-15', '07:17', 'Tepat Waktu', null, null, 5320],
  ['muyas123', '2026-08-15', '07:11', 'Tepat Waktu', null, null, 5320],
  ['indra123', '2026-08-15', '07:09', 'Tepat Waktu', '14:09', 'Pulang', 5320],
  ['tun123', '2026-08-15', '07:01', 'Tepat Waktu', null, null, 5321],
  ['fitri123', '2026-08-15', '06:34', 'Tepat Waktu', '18:14', 'Pulang', 5320],

  // 14/08/2026
  ['tami123', '2026-08-14', '07:26', 'Tepat Waktu', '16:38', 'Pulang', 5318],
  ['ririn123', '2026-08-14', '07:26', 'Tepat Waktu', '16:36', 'Pulang', 5324],
  ['mut123', '2026-08-14', '07:16', 'Tepat Waktu', null, null, 5327],
  ['lala123', '2026-08-14', '07:13', 'Tepat Waktu', null, null, 5325],
  ['indra123', '2026-08-14', '07:08', 'Tepat Waktu', '14:26', 'Pulang', 5320],
  ['fitri123', '2026-08-14', '07:08', 'Tepat Waktu', '16:00', 'Pulang', 5324],
  ['muyas123', '2026-08-14', '07:07', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-08-14', '07:05', 'Tepat Waktu', null, null, 5320],
  ['ifa123', '2026-08-14', '07:03', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-08-14', '06:38', 'Tepat Waktu', '14:26', 'Pulang', 5320],
  ['tun123', '2026-08-14', '06:36', 'Tepat Waktu', '13:16', 'Pulang', 5320],

  // 13/08/2026
  ['sri123', '2026-08-13', '08:04', 'Tepat Waktu', '17:07', 'Pulang', 5320],
  ['indra123', '2026-08-13', '07:27', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-08-13', '07:27', 'Tepat Waktu', null, null, 5323],
  ['ifa123', '2026-08-13', '07:18', 'Tepat Waktu', null, null, 5320],
  ['ririn123', '2026-08-13', '07:17', 'Tepat Waktu', null, null, 5319],
  ['lala123', '2026-08-13', '07:09', 'Tepat Waktu', '15:21', 'Pulang', 5325],
  ['muyas123', '2026-08-13', '07:03', 'Tepat Waktu', null, null, 5319],
  ['mut123', '2026-08-13', '07:02', 'Tepat Waktu', '16:44', 'Pulang', 5325],
  ['fitri123', '2026-08-13', '07:01', 'Tepat Waktu', '17:20', 'Pulang', 5320],
  ['nasty123', '2026-08-13', '06:53', 'Tepat Waktu', null, null, 5319],
  ['tun123', '2026-08-13', '06:53', 'Tepat Waktu', null, null, 5321],
  ['rifa123', '2026-08-13', '06:51', 'Tepat Waktu', null, null, 5320],

  // 12/08/2026
  ['indra123', '2026-08-12', '07:11', 'Tepat Waktu', null, null, 5319],
  ['fitri123', '2026-08-12', '07:00', 'Tepat Waktu', '16:06', 'Pulang', 5320],
  ['ifa123', '2026-08-12', '06:52', 'Tepat Waktu', '18:01', 'Pulang', 5319],
  ['lala123', '2026-08-12', '06:50', 'Tepat Waktu', null, null, 5326],
  ['muyas123', '2026-08-12', '06:45', 'Tepat Waktu', null, null, 5323],
  ['tun123', '2026-08-12', '06:43', 'Tepat Waktu', '14:47', 'Pulang', 5320],
  ['nasty123', '2026-08-12', '06:42', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-12', '06:40', 'Tepat Waktu', null, null, 5320],
  ['mut123', '2026-08-12', '06:31', 'Tepat Waktu', null, null, 5328],
  ['tami123', '2026-08-12', '06:31', 'Tepat Waktu', '17:17', 'Pulang', 5319],
  ['ririn123', '2026-08-12', '06:30', 'Tepat Waktu', '17:15', 'Pulang', 5320],

  // 11/08/2026
  ['sri123', '2026-08-11', '07:56', 'Tepat Waktu', null, null, 5321],
  ['fitri123', '2026-08-11', '07:45', 'Tepat Waktu', '14:44', 'Pulang', 5320],
  ['indra123', '2026-08-11', '07:19', 'Tepat Waktu', null, null, 5322],
  ['tami123', '2026-08-11', '07:17', 'Tepat Waktu', '15:57', 'Pulang', 5317],
  ['ririn123', '2026-08-11', '07:17', 'Tepat Waktu', '15:57', 'Pulang', 5319],
  ['mut123', '2026-08-11', '07:14', 'Tepat Waktu', null, null, 5321],
  ['ifa123', '2026-08-11', '07:12', 'Tepat Waktu', null, null, 5320],
  ['muyas123', '2026-08-11', '07:09', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-08-11', '07:06', 'Tepat Waktu', '14:04', 'Pulang', 5316],
  ['lala123', '2026-08-11', '06:57', 'Tepat Waktu', null, null, 5320],
  ['tun123', '2026-08-11', '06:33', 'Tepat Waktu', '16:08', 'Pulang', 5320],
  ['nasty123', '2026-08-11', '06:30', 'Tepat Waktu', null, null, 5320],

  // 10/08/2026
  ['mut123', '2026-08-10', '14:47', 'Terlambat', '14:47', 'Pulang', 5322],
  ['sri123', '2026-08-10', '10:02', 'Terlambat', null, null, 5315],
  ['indra123', '2026-08-10', '07:59', 'Tepat Waktu', '14:47', 'Pulang', 5320],
  ['tami123', '2026-08-10', '07:09', 'Tepat Waktu', '14:41', 'Pulang', 5319],
  ['nasty123', '2026-08-10', '07:08', 'Tepat Waktu', '14:47', 'Pulang', 5320],
  ['ririn123', '2026-08-10', '07:08', 'Tepat Waktu', '14:41', 'Pulang', 5318],
  ['muyas123', '2026-08-10', '07:02', 'Tepat Waktu', '14:46', 'Pulang', 5320],
  ['tun123', '2026-08-10', '07:02', 'Tepat Waktu', '14:48', 'Pulang', 5323],
  ['fitri123', '2026-08-10', '06:59', 'Tepat Waktu', '15:11', 'Pulang', 5316],
  ['lala123', '2026-08-10', '06:59', 'Tepat Waktu', '14:48', 'Pulang', 5320],
  ['rifa123', '2026-08-10', '06:33', 'Tepat Waktu', '15:51', 'Pulang', 5321],
  ['ifa123', '2026-08-10', '06:28', 'Tepat Waktu', null, null, 5320],

  // 08/08/2026
  ['indra123', '2026-08-08', '07:47', 'Tepat Waktu', null, null, 5316],
  ['ifa123', '2026-08-08', '07:24', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-08-08', '07:17', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-08-08', '07:15', 'Tepat Waktu', null, null, 5319],
  ['ririn123', '2026-08-08', '07:15', 'Tepat Waktu', null, null, 5320],
  ['muyas123', '2026-08-08', '07:02', 'Tepat Waktu', null, null, 5323],
  ['tun123', '2026-08-08', '06:52', 'Tepat Waktu', '15:06', 'Pulang', 5321],
  ['rifa123', '2026-08-08', '06:49', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-08-08', '06:34', 'Tepat Waktu', '15:19', 'Pulang', 5320],
  ['lala123', '2026-08-08', '06:31', 'Tepat Waktu', null, null, 5321],

  // 07/08/2026
  ['ifa123', '2026-08-07', '07:35', 'Tepat Waktu', null, null, 5319],
  ['fitri123', '2026-08-07', '07:21', 'Tepat Waktu', '12:16', 'Pulang', 5320],
  ['nasty123', '2026-08-07', '07:14', 'Tepat Waktu', '12:33', 'Pulang', 5319],
  ['ririn123', '2026-08-07', '07:13', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-07', '07:07', 'Tepat Waktu', null, null, 5323],
  ['muyas123', '2026-08-07', '07:06', 'Tepat Waktu', null, null, 5321],
  ['lala123', '2026-08-07', '06:57', 'Tepat Waktu', null, null, 5320],
  ['tun123', '2026-08-07', '06:50', 'Tepat Waktu', '12:29', 'Pulang', 5321],

  // 06/08/2026
  ['tami123', '2026-08-06', '18:10', 'Terlambat', '18:11', 'Pulang', 8454],
  ['ririn123', '2026-08-06', '07:25', 'Tepat Waktu', '18:09', 'Pulang', 5312],
  ['ifa123', '2026-08-06', '07:15', 'Tepat Waktu', null, null, 5319],
  ['sri123', '2026-08-06', '07:12', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-08-06', '07:08', 'Tepat Waktu', null, null, 5319],
  ['rifa123', '2026-08-06', '07:08', 'Tepat Waktu', null, null, 5322],
  ['fitri123', '2026-08-06', '07:08', 'Tepat Waktu', '15:28', 'Pulang', 5322],
  ['indra123', '2026-08-06', '07:04', 'Tepat Waktu', null, null, 5320],
  ['lala123', '2026-08-06', '07:02', 'Tepat Waktu', null, null, 5319],
  ['mut123', '2026-08-06', '07:01', 'Tepat Waktu', null, null, 5321],
  ['tun123', '2026-08-06', '06:49', 'Tepat Waktu', '14:47', 'Pulang', 5319],

  // 05/08/2026
  ['ifa123', '2026-08-05', '07:22', 'Tepat Waktu', '16:21', 'Pulang', 5320],
  ['lala123', '2026-08-05', '07:16', 'Tepat Waktu', null, null, 5324],
  ['muyas123', '2026-08-05', '07:06', 'Tepat Waktu', '14:30', 'Pulang', 5319],
  ['fitri123', '2026-08-05', '07:05', 'Tepat Waktu', null, null, 5320],
  ['indra123', '2026-08-05', '07:03', 'Tepat Waktu', '14:32', 'Pulang', 5320],
  ['nasty123', '2026-08-05', '07:00', 'Tepat Waktu', null, null, 5320],
  ['mut123', '2026-08-05', '07:00', 'Tepat Waktu', null, null, 5322],
  ['tami123', '2026-08-05', '06:32', 'Tepat Waktu', '17:04', 'Pulang', 5317],
  ['tun123', '2026-08-05', '06:32', 'Tepat Waktu', '10:03', 'Pulang', 5318],
  ['ririn123', '2026-08-05', '06:31', 'Tepat Waktu', '17:02', 'Pulang', 5317],

  // 04/08/2026
  ['fitri123', '2026-08-04', '07:48', 'Tepat Waktu', '14:40', 'Pulang', 5320],
  ['muyas123', '2026-08-04', '07:12', 'Tepat Waktu', null, null, 5324],
  ['tami123', '2026-08-04', '07:08', 'Tepat Waktu', '17:46', 'Pulang', 5320],
  ['tun123', '2026-08-04', '07:08', 'Tepat Waktu', '17:48', 'Pulang', 5319],
  ['ririn123', '2026-08-04', '07:07', 'Tepat Waktu', '17:44', 'Pulang', 5323],
  ['ifa123', '2026-08-04', '07:07', 'Tepat Waktu', null, null, 5317],
  ['indra123', '2026-08-04', '07:04', 'Tepat Waktu', null, null, 5320],
  ['mut123', '2026-08-04', '07:00', 'Tepat Waktu', null, null, 5320],
  ['lala123', '2026-08-04', '06:56', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-08-04', '06:54', 'Tepat Waktu', null, null, 5321],
  ['sri123', '2026-08-04', '06:40', 'Tepat Waktu', null, null, 1507],
  ['nasty123', '2026-08-04', '06:33', 'Tepat Waktu', null, null, 5320],

  // 03/08/2026
  ['fitri123', '2026-08-03', '07:09', 'Tepat Waktu', '14:50', 'Pulang', 5323],
  ['tun123', '2026-08-03', '07:07', 'Tepat Waktu', '22:31', 'Pulang', 5318],
  ['ririn123', '2026-08-03', '07:06', 'Tepat Waktu', '22:30', 'Pulang', 5320],
  ['ifa123', '2026-08-03', '07:05', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-08-03', '07:04', 'Tepat Waktu', '14:03', 'Pulang', 5320],
  ['muyas123', '2026-08-03', '07:02', 'Tepat Waktu', null, null, 5320],
  ['mut123', '2026-08-03', '06:59', 'Tepat Waktu', null, null, 5320],
  ['tami123', '2026-08-03', '06:59', 'Tepat Waktu', null, null, 5324],
  ['lala123', '2026-08-03', '06:57', 'Tepat Waktu', null, null, 5320],
  ['indra123', '2026-08-03', '06:57', 'Tepat Waktu', null, null, 5321],
  ['rifa123', '2026-08-03', '06:24', 'Tepat Waktu', '13:36', 'Pulang', 5322],
  ['sri123', '2026-08-03', '06:11', 'Tepat Waktu', '17:28', 'Pulang', 1509],

  // 01/08/2026
  ['sri123', '2026-08-01', '07:54', 'Tepat Waktu', '15:49', 'Pulang', 5319],
  ['indra123', '2026-08-01', '07:47', 'Tepat Waktu', '16:04', 'Pulang', 5312],
  ['tun123', '2026-08-01', '07:23', 'Tepat Waktu', '15:57', 'Pulang', 5321],
  ['tami123', '2026-08-01', '07:23', 'Tepat Waktu', '15:57', 'Pulang', 5319],
  ['ririn123', '2026-08-01', '07:23', 'Tepat Waktu', '15:57', 'Pulang', 5323],
  ['ifa123', '2026-08-01', '07:13', 'Tepat Waktu', '07:13', 'Pulang', 5319],
  ['mut123', '2026-08-01', '07:04', 'Tepat Waktu', '16:11', 'Pulang', 5320],
  ['nasty123', '2026-08-01', '07:01', 'Tepat Waktu', '16:44', 'Pulang', 5320],
  ['muyas123', '2026-08-01', '06:56', 'Tepat Waktu', '16:48', 'Pulang', 5320],
  ['rifa123', '2026-08-01', '06:52', 'Tepat Waktu', null, null, 5323],
  ['fitri123', '2026-08-01', '06:47', 'Tepat Waktu', '16:44', 'Pulang', 5320],
  ['lala123', '2026-08-01', '06:39', 'Tepat Waktu', '14:16', 'Pulang', 5320],

  // 31/07/2026
  ['mut123', '2026-07-31', '07:10', 'Tepat Waktu', null, null, 5321],
  ['ririn123', '2026-07-31', '07:09', 'Tepat Waktu', '14:58', 'Pulang', 5319],
  ['tami123', '2026-07-31', '07:09', 'Tepat Waktu', '14:59', 'Pulang', 5320],
  ['tun123', '2026-07-31', '07:08', 'Tepat Waktu', '15:02', 'Pulang', 5320],
  ['ifa123', '2026-07-31', '07:08', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-07-31', '07:06', 'Tepat Waktu', null, null, 5320],
  ['lala123', '2026-07-31', '06:56', 'Tepat Waktu', null, null, 5323],
  ['muyas123', '2026-07-31', '06:54', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-07-31', '06:32', 'Tepat Waktu', null, null, 5320],
  ['nasty123', '2026-07-31', '06:30', 'Tepat Waktu', null, null, 5323],

  // 30/07/2026
  ['tami123', '2026-07-30', '07:17', 'Tepat Waktu', null, null, 5319],
  ['nasty123', '2026-07-30', '07:15', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-07-30', '07:00', 'Tepat Waktu', '15:13', 'Pulang', 5327],
  ['muyas123', '2026-07-30', '06:57', 'Tepat Waktu', null, null, 5320],
  ['tun123', '2026-07-30', '06:47', 'Tepat Waktu', null, null, 5320],
  ['ririn123', '2026-07-30', '06:46', 'Tepat Waktu', null, null, 5318],
  ['lala123', '2026-07-30', '06:45', 'Tepat Waktu', '15:07', 'Pulang', 5320],
  ['rifa123', '2026-07-30', '06:37', 'Tepat Waktu', null, null, 5321],

  // 29/07/2026
  ['ririn123', '2026-07-29', '19:05', 'Terlambat', '19:06', 'Pulang', 8453],
  ['ifa123', '2026-07-29', '07:26', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-07-29', '07:10', 'Tepat Waktu', null, null, 5322],
  ['muyas123', '2026-07-29', '07:06', 'Tepat Waktu', null, null, 5318],
  ['lala123', '2026-07-29', '07:01', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-07-29', '07:00', 'Tepat Waktu', null, null, 5321],
  ['mut123', '2026-07-29', '06:54', 'Tepat Waktu', null, null, 5320],
  ['sri123', '2026-07-29', '06:25', 'Tepat Waktu', null, null, 1510],

  // 28/07/2026
  ['fitri123', '2026-07-28', '07:12', 'Tepat Waktu', '15:33', 'Pulang', 5286],
  ['ifa123', '2026-07-28', '07:10', 'Tepat Waktu', null, null, 5319],
  ['mut123', '2026-07-28', '07:01', 'Tepat Waktu', null, null, 5324],
  ['ririn123', '2026-07-28', '07:00', 'Tepat Waktu', null, null, 5315],
  ['muyas123', '2026-07-28', '06:57', 'Tepat Waktu', null, null, 5320],
  ['rifa123', '2026-07-28', '06:46', 'Tepat Waktu', null, null, 5319],
  ['lala123', '2026-07-28', '06:31', 'Tepat Waktu', '14:00', 'Pulang', 5320],

  // 27/07/2026
  ['nasty123', '2026-07-27', '07:17', 'Tepat Waktu', null, null, 5320],
  ['fitri123', '2026-07-27', '07:02', 'Tepat Waktu', '15:00', 'Pulang', 5320],
  ['muyas123', '2026-07-27', '06:59', 'Tepat Waktu', null, null, 5320],
  ['lala123', '2026-07-27', '06:58', 'Tepat Waktu', '16:05', 'Pulang', 5320],
  ['mut123', '2026-07-27', '06:56', 'Tepat Waktu', null, null, 5320],
  ['ifa123', '2026-07-27', '06:45', 'Tepat Waktu', null, null, 5320],
  ['ririn123', '2026-07-27', '06:31', 'Tepat Waktu', '15:54', 'Pulang', 5326],
  ['rifa123', '2026-07-27', '06:31', 'Tepat Waktu', '15:41', 'Pulang', 5320],

  // 25/07/2026
  ['sri123', '2026-07-25', '20:35', 'Terlambat', '20:35', 'Pulang', 18575],
  ['nasty123', '2026-07-25', '13:44', 'Terlambat', '13:44', 'Pulang', 334],
  ['ifa123', '2026-07-25', '12:40', 'Terlambat', null, null, 5320],
  ['tami123', '2026-07-25', '12:28', 'Terlambat', null, null, 5320],
  ['tun123', '2026-07-25', '12:28', 'Terlambat', null, null, 5320],
  ['indra123', '2026-07-25', '12:28', 'Terlambat', '12:28', 'Pulang', 6384],
  ['fitri123', '2026-07-25', '12:25', 'Terlambat', null, null, 5320],
  ['mut123', '2026-07-25', '12:24', 'Terlambat', null, null, 5320],
  ['rifa123', '2026-07-25', '10:50', 'Terlambat', null, null, 5320],
  ['lala123', '2026-07-25', '10:49', 'Terlambat', null, null, 5322],
  ['muyas123', '2026-07-25', '10:23', 'Terlambat', null, null, 5321],

  // 24/07/2026
  ['ifa123', '2026-07-24', '14:24', 'Terlambat', '14:25', 'Pulang', 5322],
  ['muyas123', '2026-07-24', '07:09', 'Tepat Waktu', null, null, 5324],

  // 22/07/2026
  ['sri123', '2026-07-22', '11:03', 'Terlambat', null, null, 8689],

  // 21/07/2026
  ['mut123', '2026-07-21', '10:57', 'Terlambat', '10:58', 'Pulang', 2061],
  ['ririn123', '2026-07-21', '10:55', 'Tepat Waktu', null, null, 2061],
  ['sri123', '2026-07-21', '10:36', 'Terlambat', '11:04', 'Pulang', 2061],

  // 20/07/2026
  ['sri123', '2026-07-20', '20:11', 'Tepat Waktu', '20:12', 'Pulang', 1107],

  // 17/07/2026
  ['ririn123', '2026-07-17', '13:07', 'Tepat Waktu', null, 'Belum', 5312],

  // 16/07/2026
  ['ririn123', '2026-07-16', '13:27', 'Tepat Waktu', '14:42', 'Pulang', 2061],
  ['sri123', '2026-07-16', '13:24', 'Tepat Waktu', '14:40', 'Pulang', 2061],
];

const METERS_PER_DEG_LAT = 111_320;

function coordAtDistance(distanceMeters: number): { lat: number; lng: number } {
  const lat = Number(
    (SEED_SETTINGS.target_lat + distanceMeters / METERS_PER_DEG_LAT).toFixed(6)
  );
  const lng = SEED_SETTINGS.target_lng;
  return { lat, lng };
}

export function toWibIsoTimestamp(dateIso: string, hhmm: string): string {
  return `${dateIso}T${hhmm}:00+07:00`;
}

export function buildSeedAttendanceLogs(
  userIdByUsername: Map<string, string>,
  makeId: (index: number) => string
): AttendanceLog[] {
  const logs: AttendanceLog[] = [];
  const nowIso = new Date().toISOString();

  for (let i = 0; i < SEED_ATTENDANCE_ROWS.length; i++) {
    const [username, dateIso, checkinHHMM, checkinStatus, checkoutHHMM, checkoutStatus, distanceM] =
      SEED_ATTENDANCE_ROWS[i];
    const userId = userIdByUsername.get(username);
    if (!userId) continue;

    const coords = coordAtDistance(distanceM);
    const checkinIso = toWibIsoTimestamp(dateIso, checkinHHMM);
    const checkoutIso = checkoutHHMM ? toWibIsoTimestamp(dateIso, checkoutHHMM) : null;

    logs.push({
      id: makeId(i),
      user_id: userId,
      attendance_date: dateIso,
      checkin_time: checkinIso,
      checkin_status: checkinStatus,
      checkin_lat: coords.lat,
      checkin_lng: coords.lng,
      checkin_distance_m: distanceM,
      checkout_time: checkoutIso,
      checkout_status: checkoutStatus,
      checkout_lat: checkoutIso ? coords.lat : null,
      checkout_lng: checkoutIso ? coords.lng : null,
      checkout_distance_m: checkoutIso ? distanceM : null,
      created_at: checkinIso || nowIso,
      updated_at: checkoutIso || checkinIso || nowIso,
    });
  }

  return logs;
}
