import { z } from "zod";

import {
    defineNotificationType,
    educationLevelOptions,
    raceColorOptions,
    timeUnitOptions,
    yesNoUnknownOptions,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

// -----------------------------------------------------------------------------
// 1. DADOS DO PACIENTE
// -----------------------------------------------------------------------------
const patientSection = {
    id: "patient",
    title: "Dados do Paciente",
    description: "Capture o retrato do paciente na notificação, mesmo quando ele já existe no cadastro geral.",
    columns: 3,
    fields: [
        { name: "patient_name", label: "Nome", kind: "text", schema: z.string().min(3, "Nome obrigatório"), defaultValue: "" },
        { name: "patient_cpf", label: "CPF", kind: "text", schema: z.string().min(11, "CPF obrigatório"), defaultValue: "" },
        { name: "patient_birth_date", label: "Data de nascimento", kind: "date", schema: z.string().min(1, "Data de nascimento obrigatória"), defaultValue: "" },
        { name: "patient_age_unit", label: "Idade (Unidade)", kind: "select", schema: optionalTextSchema, defaultValue: "", options: timeUnitOptions },
        { name: "patient_age_value", label: "Idade (Valor)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "sex", label: "Sexo", kind: "select", schema: z.string().min(1, "Sexo obrigatório"), defaultValue: "female", options: [{ label: "Feminino", value: "female" }] },
        {
            name: "pregnant",
            label: "Gestante",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - 1º Trimestre", value: "1" },
                { label: "2 - 2º Trimestre", value: "2" },
                { label: "3 - 3º Trimestre", value: "3" },
                { label: "4 - Idade gestacional ignorada", value: "4" },
                { label: "5 - Não", value: "5" },
                { label: "6 - Não se aplica", value: "6" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "race_color", label: "Raça/Cor", kind: "select", schema: z.string().min(1, "Raça/Cor obrigatória"), defaultValue: "unknown", options: raceColorOptions },
        {
            name: "education_level",
            label: "Escolaridade",
            kind: "select",
            schema: z.string().min(1, "Escolaridade obrigatória"),
            defaultValue: "unknown",
            options: [
                ...educationLevelOptions,
                { label: "Não se aplica", value: "not_applicable" }
            ],
        },
        { name: "sus_card_number", label: "Cartão SUS", kind: "text", schema: z.string().min(1, "Cartão SUS obrigatório"), defaultValue: "" },
        { name: "mother_name", label: "Nome da mãe", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 2. DADOS DE RESIDÊNCIA
// -----------------------------------------------------------------------------
const residenceSection = {
    id: "residence",
    title: "Dados de Residência",
    description: "Informações de endereço de residência do paciente.",
    columns: 3,
    fields: [
        { name: "residence_state", label: "UF", kind: "text", schema: z.string().min(2, "UF obrigatória"), defaultValue: "" },
        { name: "residence_city", label: "Município de Residência", kind: "text", schema: z.string().min(1, "Município obrigatório"), defaultValue: "" },
        { name: "residence_district", label: "Distrito", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_neighborhood", label: "Bairro", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_street", label: "Logradouro (rua, avenida,...)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_number", label: "Número", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_complement", label: "Complemento (apto., casa, ...)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_geo1", label: "Geo campo 1", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_geo2", label: "Geo campo 2", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_reference", label: "Ponto de Referência", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_cep", label: "CEP", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_phone", label: "(DDD) Telefone", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "residence_zone",
            label: "Zona",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Urbana", value: "1" },
                { label: "2 - Rural", value: "2" },
                { label: "3 - Periurbana", value: "3" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
        { name: "residence_country", label: "País (se residente fora do Brasil)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 3. ANTECEDENTES EPIDEMIOLÓGICOS DA MÃE
// -----------------------------------------------------------------------------
const epidemiologicalSection = {
    id: "epidemiological",
    title: "Antecedentes Epidemiológicos",
    description: "Diagnóstico e evidência laboratorial do HIV na gestante.",
    columns: 3,
    fields: [
        { name: "dt_diagnosis", label: "Data do Diagnóstico", kind: "date", schema: z.string().min(1, "Data do diagnóstico é obrigatória"), defaultValue: "" },
        { name: "occupation", label: "Ocupação", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "hiv_lab_evidence",
            label: "Evidência laboratorial do HIV",
            kind: "select",
            schema: z.string().min(1, "Evidência laboratorial do HIV obrigatória"),
            defaultValue: "",
            options: [
                { label: "1 - Antes do pré-natal", value: "1" },
                { label: "2 - Durante o pré-natal", value: "2" },
                { label: "3 - Durante o parto", value: "3" },
                { label: "4 - Após o parto", value: "4" },
            ],
        },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 4. DADOS DO PRÉ-NATAL
// -----------------------------------------------------------------------------
const prenatalSection = {
    id: "prenatal",
    title: "Dados do Pré-Natal",
    description: "Local do pré-natal e uso de antirretrovirais para profilaxia.",
    columns: 3,
    fields: [
        { name: "prenatal_care", label: "Fez/Faz pré-natal?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "prenatal_uf", label: "UF (Pré-Natal)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "prenatal_city", label: "Município de realização do Pré-Natal", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "prenatal_unit", label: "Unidade de realização do Pré-Natal", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "sisprenatal_number", label: "Nº da Gestante no SISPRENATAL", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "antiretroviral_prophylaxis", label: "Uso de antirretrovirais para profilaxia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "dt_antiretroviral_start", label: "Data do início do uso de antirretroviral para profilaxia", kind: "date", schema: optionalTextSchema, defaultValue: "" },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 5. DADOS DO PARTO
// -----------------------------------------------------------------------------
const deliverySection = {
    id: "delivery",
    title: "Dados do Parto",
    description: "Local, tipo e evolução do parto e profilaxia antirretroviral.",
    columns: 3,
    fields: [
        { name: "delivery_uf", label: "UF (Parto)", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "delivery_city", label: "Município do local do parto", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "delivery_unit", label: "Local de realização do parto", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "dt_delivery", label: "Data do parto", kind: "date", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "delivery_type",
            label: "Tipo de parto",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Vaginal", value: "1" },
                { label: "2 - Cesárea eletiva", value: "2" },
                { label: "3 - Cesárea de urgência", value: "3" },
                { label: "4 - Não se aplica", value: "4" },
            ],
        },
        { name: "delivery_antiretroviral_prophylaxis", label: "Fez uso de profilaxia antirretroviral durante o parto?", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        {
            name: "pregnancy_outcome",
            label: "Evolução da gravidez",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "",
            options: [
                { label: "1 - Nascido vivo", value: "1" },
                { label: "2 - Natimorto", value: "2" },
                { label: "3 - Aborto", value: "3" },
                { label: "4 - Não se aplica", value: "4" },
            ],
        },
        {
            name: "child_prophylaxis_start",
            label: "Início da profilaxia antirretroviral na criança (horas)",
            kind: "select",
            schema: optionalTextSchema,
            defaultValue: "9",
            options: [
                { label: "1 - Nas primeiras 24h do nascimento", value: "1" },
                { label: "2 - Após 24h do nascimento", value: "2" },
                { label: "3 - Não se aplica", value: "3" },
                { label: "4 - Não realizado", value: "4" },
                { label: "9 - Ignorado", value: "9" },
            ],
        },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    patientSection,
    residenceSection,
    epidemiologicalSection,
    prenatalSection,
    deliverySection,
] as const satisfies readonly NotificationSectionDefinition[];

export const pregnantHivNotificationDefinition = defineNotificationType({
    id: 135,
    slug: "pregnant_hiv",
    label: "Gestante HIV",
    description: "Ficha de investigação para Gestante HIV+ (CID10 Z21). Definição de caso: Para fins de notificação, entende-se por gestante HIV+ aquela em que for detectada a infecção por HIV ou as que já têm o diagnóstico confirmado como aids. Para tanto, não se espera a realização de testes confirmatórios.",
    sections,
});
