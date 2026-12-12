import { api } from './client'
import type {
  AuthCredentials,
  TokenResponse,
  User,
} from '../types'

export async function register(
  credentials: AuthCredentials,
): Promise<User> {
  const { data } = await api.post<User>(
    '/auth/register',
    credentials,
  )

  return data
}

export async function login(
  credentials: AuthCredentials,
): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>(
    '/auth/login',
    credentials,
  )

  return data
}

export async function getProfile(): Promise<User> {
  const { data } = await api.get<User>('/auth/me')

  return data
}