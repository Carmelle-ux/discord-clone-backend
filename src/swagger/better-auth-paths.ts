import { OpenAPIObject } from '@nestjs/swagger';

/**
 * Ajoute les routes auto-gérées par Better Auth (middleware) au document Swagger.
 * Ces routes ne passent pas par un contrôleur NestJS, donc Swagger ne les détecte
 * pas automatiquement. On les documente manuellement ici.
 *
 * Préfixe réel : /api/auth (valeur par défaut de Better Auth, car `basePath`
 * n'est pas surchargé dans auth.ts).
 */
export function addBetterAuthPaths(doc: OpenAPIObject): void {
  // ── POST /api/auth/sign-up/email ─────────────────────────────────────
  doc.paths['/api/auth/sign-up/email'] = {
    post: {
      tags: ['Auth (Better Auth)'],
      summary: 'Inscription par email et mot de passe',
      description:
        'Crée un nouvel utilisateur et retourne un token de session.\n\n' +
        'Le token est automatiquement placé dans un cookie `better-auth.session_token`.',
      operationId: 'betterAuthSignUpEmail',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password', 'name', 'username'],
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com',
                  description: "Email de l'utilisateur",
                },
                password: {
                  type: 'string',
                  format: 'password',
                  example: 'password123',
                  description: 'Mot de passe',
                },
                name: {
                  type: 'string',
                  example: 'Jean Dupont',
                  description: 'Nom complet',
                },
                username: {
                  type: 'string',
                  example: 'jean.dupont',
                  description: "Nom d'utilisateur unique",
                },
              },
            },
            examples: {
              inscriptionSimple: {
                summary: 'Inscription standard',
                value: {
                  email: 'user@example.com',
                  password: 'password123',
                  name: 'Jean Dupont',
                  username: 'jean.dupont',
                },
              },
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Inscription réussie — token et données utilisateur',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  token: {
                    type: 'string',
                    description: 'Token de session',
                    example:
                      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbHh...',
                  },
                  user: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', example: 'clx123abc456def789' },
                      username: { type: 'string', example: 'jean.dupont' },
                      name: { type: 'string', example: 'Jean Dupont' },
                      email: {
                        type: 'string',
                        format: 'email',
                        example: 'user@example.com',
                      },
                      emailVerified: { type: 'boolean', example: false },
                      image: {
                        type: 'string',
                        nullable: true,
                        example: null,
                      },
                      bio: {
                        type: 'string',
                        nullable: true,
                        example: null,
                      },
                      status: {
                        type: 'string',
                        example: 'offline',
                      },
                      createdAt: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-07-12T10:00:00.000Z',
                      },
                      updatedAt: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-07-12T10:00:00.000Z',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '422': {
          description: 'Email ou username déjà utilisé, ou données invalides',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'User already exists',
                  },
                },
              },
              example: { message: 'User already exists' },
            },
          },
        },
      },
    },
  };

  // ── POST /api/auth/sign-in/email ─────────────────────────────────────
  doc.paths['/api/auth/sign-in/email'] = {
    post: {
      tags: ['Auth (Better Auth)'],
      summary: 'Connexion par email et mot de passe',
      description:
        'Authentifie un utilisateur et retourne un token de session.\n\n' +
        'Le token est automatiquement placé dans un cookie `better-auth.session_token`.',
      operationId: 'betterAuthSignInEmail',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com',
                  description: 'Email de connexion',
                },
                password: {
                  type: 'string',
                  format: 'password',
                  example: 'password123',
                  description: 'Mot de passe',
                },
                rememberMe: {
                  type: 'boolean',
                  example: false,
                  description:
                    'Si true, la session persiste plus longtemps. Défaut : false.',
                },
              },
            },
            examples: {
              connexionSimple: {
                summary: 'Connexion simple',
                value: {
                  email: 'user@example.com',
                  password: 'password123',
                },
              },
              connexionRememberMe: {
                summary: 'Connexion avec "se souvenir de moi"',
                value: {
                  email: 'user@example.com',
                  password: 'password123',
                  rememberMe: true,
                },
              },
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Connexion réussie — token et données utilisateur',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  token: {
                    type: 'string',
                    description: 'Token de session',
                    example:
                      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbHh...',
                  },
                  user: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', example: 'clx123abc456def789' },
                      username: { type: 'string', example: 'jean.dupont' },
                      name: { type: 'string', example: 'Jean Dupont' },
                      email: {
                        type: 'string',
                        format: 'email',
                        example: 'user@example.com',
                      },
                      emailVerified: { type: 'boolean', example: false },
                      image: {
                        type: 'string',
                        nullable: true,
                        example: null,
                      },
                      bio: {
                        type: 'string',
                        nullable: true,
                        example: null,
                      },
                      status: {
                        type: 'string',
                        example: 'online',
                      },
                      createdAt: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-07-12T10:00:00.000Z',
                      },
                      updatedAt: {
                        type: 'string',
                        format: 'date-time',
                        example: '2026-07-12T10:00:00.000Z',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        '401': {
          description: 'Identifiants invalides',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Invalid email or password',
                  },
                },
              },
              example: { message: 'Invalid email or password' },
            },
          },
        },
      },
    },
  };

  // ── POST /api/auth/sign-out ───────────────────────────────────────────
  doc.paths['/api/auth/sign-out'] = {
    post: {
      tags: ['Auth (Better Auth)'],
      summary: 'Déconnexion',
      description:
        'Révoque la session courante et invalide le cookie `better-auth.session_token`.',
      operationId: 'betterAuthSignOut',
      responses: {
        '200': {
          description: 'Déconnexion réussie',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                },
              },
              example: { success: true },
            },
          },
        },
      },
    },
  };
}
