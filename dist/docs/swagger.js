"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerDocument = void 0;
exports.swaggerDocument = {
    openapi: "3.0.0",
    info: {
        title: "Sistema de Agendamento API",
        version: "1.0.0",
        description: "Documentação completa dos endpoints da API de agendamentos e serviços para clientes e profissionais.",
    },
    servers: [
        {
            url: "http://localhost:3000",
            description: "Servidor Local de Desenvolvimento",
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description: "Envie o token JWT no cabeçalho Authorization: Bearer <token>",
            },
            cookieAuth: {
                type: "apiKey",
                in: "cookie",
                name: "jwt_token",
                description: "Cookie httpOnly configurado automaticamente no Login/Signin",
            },
        },
        schemas: {
            ErrorResponse: {
                type: "object",
                properties: {
                    error: { type: "string" },
                },
            },
            UserInput: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                    name: { type: "string", example: "João Silva" },
                    email: { type: "string", format: "email", example: "joao@email.com" },
                    password: { type: "string", format: "password", example: "123456" },
                },
            },
            LoginInput: {
                type: "object",
                required: ["email", "password"],
                properties: {
                    email: { type: "string", format: "email", example: "joao@email.com" },
                    password: { type: "string", format: "password", example: "123456" },
                },
            },
            AuthResponse: {
                type: "object",
                properties: {
                    success: { type: "string", example: "User logged successfully" },
                    token: { type: "string" },
                    user: {
                        type: "object",
                        properties: {
                            id: { type: "string", format: "uuid" },
                            name: { type: "string" },
                            email: { type: "string" },
                        },
                    },
                },
            },
            ServiceInput: {
                type: "object",
                required: ["name", "durationMinutes", "price"],
                properties: {
                    name: { type: "string", example: "Corte de Cabelo" },
                    description: {
                        type: "string",
                        maxLength: 500,
                        example: "Corte na máquina e tesoura com acabamento.",
                    },
                    durationMinutes: { type: "integer", example: 30 },
                    price: { type: "number", example: 50.0 },
                },
            },
            AvailabilityInput: {
                type: "object",
                required: ["startAt", "endAt"],
                properties: {
                    startAt: {
                        type: "string",
                        format: "date-time",
                        example: "2026-12-01T12:00:00.000Z",
                    },
                    endAt: {
                        type: "string",
                        format: "date-time",
                        example: "2026-12-01T21:00:00.000Z",
                    },
                },
            },
            AppointmentInput: {
                type: "object",
                required: ["clientId", "professionalId", "serviceId", "startAt"],
                properties: {
                    clientId: { type: "string", format: "uuid" },
                    professionalId: { type: "string", format: "uuid" },
                    serviceId: { type: "string", format: "uuid" },
                    startAt: {
                        type: "string",
                        format: "date-time",
                        example: "2026-12-01T13:00:00.000Z",
                    },
                },
            },
            UpdateAppointmentStatus: {
                type: "object",
                required: ["status"],
                properties: {
                    status: { type: "string", enum: ["COMPLETED", "CANCELLED"] },
                },
            },
        },
    },
    paths: {
        "/auth/user/signin": {
            post: {
                tags: ["Auth - Cliente"],
                summary: "Cadastro de Cliente",
                description: "Cria um novo cliente, gera o JWT e salva o cookie.",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/UserInput" },
                        },
                    },
                },
                responses: {
                    201: {
                        description: "Cadastrado com sucesso",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/AuthResponse" },
                            },
                        },
                    },
                    400: { description: "Entrada inválida" },
                    409: { description: "Email já cadastrado" },
                },
            },
        },
        "/auth/user/login": {
            post: {
                tags: ["Auth - Cliente"],
                summary: "Login de Cliente",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/LoginInput" },
                        },
                    },
                },
                responses: {
                    200: {
                        description: "Logado com sucesso",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/AuthResponse" },
                            },
                        },
                    },
                    401: { description: "Credenciais inválidas" },
                },
            },
        },
        "/auth/professional/signin": {
            post: {
                tags: ["Auth - Profissional"],
                summary: "Cadastro de Profissional",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/UserInput" },
                        },
                    },
                },
                responses: {
                    201: {
                        description: "Cadastrado com sucesso",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/AuthResponse" },
                            },
                        },
                    },
                    400: { description: "Entrada inválida" },
                    409: { description: "Email já cadastrado" },
                },
            },
        },
        "/auth/professional/login": {
            post: {
                tags: ["Auth - Profissional"],
                summary: "Login de Profissional",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/LoginInput" },
                        },
                    },
                },
                responses: {
                    200: {
                        description: "Logado com sucesso",
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/AuthResponse" },
                            },
                        },
                    },
                    401: { description: "Credenciais inválidas" },
                },
            },
        },
        "/auth/logout": {
            post: {
                tags: ["Auth"],
                summary: "Logout",
                description: "Limpa o cookie de autenticação jwt_token.",
                responses: {
                    200: { description: "Deslogado com sucesso" },
                },
            },
        },
        "/clients/{id}": {
            get: {
                tags: ["Clientes"],
                summary: "Buscar cliente por ID",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Cliente encontrado" },
                    404: { description: "Cliente não encontrado" },
                },
            },
            patch: {
                tags: ["Clientes"],
                summary: "Atualizar cliente por ID",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    email: { type: "string", format: "email" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: "Atualizado com sucesso" },
                    404: { description: "Cliente não encontrado" },
                },
            },
            delete: {
                tags: ["Clientes"],
                summary: "Deletar cliente por ID",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Deletado com sucesso" },
                    404: { description: "Cliente não encontrado" },
                },
            },
        },
        "/clients/{id}/appointments": {
            get: {
                tags: ["Clientes"],
                summary: "Listar agendamentos do cliente",
                description: "Retorna todos os agendamentos do cliente informado, incluindo serviço e profissional.",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Lista de agendamentos do cliente" },
                    400: { description: "ID inválido" },
                    403: { description: "Não autorizado a acessar os agendamentos deste cliente" },
                },
            },
        },
        "/professionals/{id}": {
            get: {
                tags: ["Profissionais"],
                summary: "Buscar profissional por ID",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Profissional encontrado" },
                    404: { description: "Profissional não encontrado" },
                },
            },
            patch: {
                tags: ["Profissionais"],
                summary: "Atualizar perfil profissional",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    email: { type: "string", format: "email" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: "Atualizado com sucesso" },
                    403: { description: "Não autorizado" },
                },
            },
            delete: {
                tags: ["Profissionais"],
                summary: "Deletar perfil profissional",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Deletado com sucesso" },
                },
            },
        },
        "/professionals/{id}/services": {
            get: {
                tags: ["Profissionais"],
                summary: "Listar serviços oferecidos pelo profissional",
                description: "Rota pública que retorna todos os serviços vinculados ao profissional informado.",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Lista de serviços do profissional" },
                    400: { description: "ID inválido" },
                    404: { description: "Profissional não encontrado" },
                },
            },
        },
        "/professionals/{id}/availability": {
            get: {
                tags: ["Profissionais"],
                summary: "Listar disponibilidades futuras do profissional",
                description: "Retorna as janelas de disponibilidade futuras (startAt > agora) cadastradas pelo profissional, ordenadas por data crescente.",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Lista de janelas de disponibilidade" },
                    400: { description: "ID inválido" },
                },
            },
        },
        "/professionals/{id}/available-slots": {
            get: {
                tags: ["Profissionais"],
                summary: "Listar slots de horários livres para um serviço",
                description: "Rota pública que divide as janelas de disponibilidade do profissional em blocos compatíveis com a duração do serviço informado, removendo horários em conflito com agendamentos SCHEDULED.",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        description: "ID do profissional",
                        schema: { type: "string", format: "uuid" },
                    },
                    {
                        name: "serviceId",
                        in: "query",
                        required: true,
                        description: "ID do serviço para cálculo da duração dos blocos",
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Lista de slots livres ({ startAt, endAt })" },
                    400: { description: "professionalId ou serviceId inválido" },
                    404: { description: "Serviço não encontrado" },
                },
            },
        },
        "/professionals/availability": {
            post: {
                tags: ["Profissionais"],
                summary: "Cadastrar horário de disponibilidade",
                description: "Cria uma janela futura de atendimento para o profissional autenticado, validando contra datas passadas e sobreposição de horários.",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/AvailabilityInput" },
                        },
                    },
                },
                responses: {
                    201: { description: "Disponibilidade criada" },
                    400: { description: "Horário inválido ou no passado" },
                    409: { description: "Conflito/sobreposição com disponibilidade existente" },
                },
            },
        },
        "/professionals/availability/{id}": {
            delete: {
                tags: ["Profissionais"],
                summary: "Remover janela de disponibilidade",
                description: "Exclui uma janela de disponibilidade pertencente ao profissional autenticado.",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        description: "ID da disponibilidade",
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Disponibilidade removida com sucesso" },
                    400: { description: "ID inválido" },
                    403: { description: "Não autorizado a remover esta disponibilidade" },
                    404: { description: "Disponibilidade não encontrada" },
                },
            },
        },
        "/professionals/{id}/appointments": {
            get: {
                tags: ["Profissionais"],
                summary: "Listar agendamentos do profissional",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Lista de agendamentos" },
                    403: { description: "Não autorizado" },
                },
            },
        },
        "/services": {
            get: {
                tags: ["Serviços"],
                summary: "Listar todos os serviços",
                description: "Lista todos os serviços ativos que possuem ao menos um profissional vinculado.",
                responses: {
                    200: { description: "Lista de serviços disponíveis" },
                },
            },
            post: {
                tags: ["Serviços"],
                summary: "Criar novo serviço (Apenas profissional)",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/ServiceInput" },
                        },
                    },
                },
                responses: {
                    201: { description: "Serviço criado e vinculado ao profissional" },
                    400: { description: "Entrada inválida" },
                },
            },
        },
        "/services/{id}": {
            get: {
                tags: ["Serviços"],
                summary: "Buscar serviço por ID",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Serviço encontrado" },
                    400: { description: "ID inválido" },
                    404: { description: "Serviço não encontrado" },
                },
            },
            patch: {
                tags: ["Serviços"],
                summary: "Atualizar serviço",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                requestBody: {
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    description: { type: "string", maxLength: 500 },
                                    durationMinutes: { type: "integer" },
                                    price: { type: "number" },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: "Serviço atualizado" },
                    401: { description: "Não autorizado a atualizar esse serviço" },
                    404: { description: "Serviço não encontrado" },
                },
            },
            delete: {
                tags: ["Serviços"],
                summary: "Deletar serviço",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Serviço deletado" },
                    403: { description: "Não autorizado" },
                },
            },
        },
        "/appointments": {
            get: {
                tags: ["Agendamentos"],
                summary: "Listar agendamentos do usuário/profissional autenticado",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                responses: {
                    200: { description: "Lista de agendamentos" },
                },
            },
            post: {
                tags: ["Agendamentos"],
                summary: "Criar novo agendamento",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/AppointmentInput" },
                        },
                    },
                },
                responses: {
                    201: { description: "Agendamento criado com sucesso" },
                    400: {
                        description: "Horário inválido ou profissional não atende este serviço",
                    },
                    409: { description: "Conflito de horário com outro agendamento" },
                },
            },
        },
        "/appointments/{id}": {
            get: {
                tags: ["Agendamentos"],
                summary: "Buscar agendamento por ID",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Detalhes do agendamento" },
                    403: { description: "Não autorizado a acessar este agendamento" },
                    404: { description: "Agendamento não encontrado" },
                },
            },
            patch: {
                tags: ["Agendamentos"],
                summary: "Atualizar status do agendamento (Apenas profissional responsável)",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/UpdateAppointmentStatus" },
                        },
                    },
                },
                responses: {
                    200: { description: "Status alterado com sucesso" },
                    403: { description: "Não autorizado a alterar este agendamento" },
                },
            },
        },
        "/appointments/{id}/cancel": {
            patch: {
                tags: ["Agendamentos"],
                summary: "Cancelar agendamento (Cliente)",
                description: "Cancela um agendamento com status SCHEDULED pertencente ao cliente autenticado, respeitando a antecedência mínima de 24 horas antes do início.",
                security: [{ bearerAuth: [] }, { cookieAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string", format: "uuid" },
                    },
                ],
                responses: {
                    200: { description: "Agendamento cancelado com sucesso" },
                    400: { description: "Prazo mínimo de 24h excedido ou status inválido" },
                    403: { description: "Não autorizado a cancelar este agendamento" },
                    404: { description: "Agendamento não encontrado" },
                },
            },
        },
    },
};
