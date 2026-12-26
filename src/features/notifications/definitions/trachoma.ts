import { z } from "zod";

import {
    defineNotificationType,
    yesNoUnknownOptions,
    type NotificationSectionDefinition,
} from "@/features/notifications/definitions/shared";

const optionalTextSchema = z.string().optional();

const caseCountSchema = z
    .number({ error: "Número inválido" })
    .int("Informe um número inteiro")
    .min(1, "Deve ser diferente de zero")
    .max(99999, "Máximo de 5 dígitos");

const clinicalFormFields = [
    "clinical_form_tf",
    "clinical_form_ti",
    "clinical_form_ts",
    "clinical_form_tt",
    "clinical_form_co",
] as const;

// -----------------------------------------------------------------------------
// 1. DADOS DO INQUÉRITO
// -----------------------------------------------------------------------------
const surveySection = {
    id: "survey",
    title: "Dados do Inquérito",
    description: "Tipo e totais do inquérito em que o caso foi identificado.",
    columns: 3,
    fields: [
        {
            name: "survey_type",
            label: "Inquérito",
            kind: "select",
            schema: z.string().min(1, "Tipo de inquérito obrigatório"),
            defaultValue: "",
            options: [
                { label: "1 - Escolar", value: "1" },
                { label: "2 - Domiciliar", value: "2" },
            ],
        },
        { name: "examined_count", label: "Nº de pessoas examinadas", kind: "number", schema: caseCountSchema, defaultValue: undefined },
        { name: "positive_count", label: "Nº de casos positivos", kind: "number", schema: caseCountSchema, defaultValue: undefined },
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 2. IDENTIFICAÇÃO DO CASO
// -----------------------------------------------------------------------------
const caseSection = {
    id: "case",
    title: "Identificação do Caso",
    description: "Uma linha da planilha do boletim: registre uma notificação para cada caso positivo.",
    columns: 3,
    fields: [
        { name: "case_number", label: "Nº do caso", kind: "text", schema: z.string().min(1, "Nº do caso obrigatório"), defaultValue: "" },
        { name: "case_initials", label: "Iniciais do caso", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        {
            name: "sex",
            label: "Sexo",
            kind: "select",
            schema: z.string().min(1, "Sexo obrigatório"),
            defaultValue: "",
            options: [
                { label: "Masculino", value: "male" },
                { label: "Feminino", value: "female" },
                { label: "Ignorado", value: "unknown" },
            ],
        },
        { name: "patient_age_years", label: "Idade (anos)", kind: "number", schema: z.number({ error: "Número inválido" }).int("Informe a idade em anos completos").min(1, "Idade mínima: 1 ano").max(98, "Idade máxima: 98 anos"), defaultValue: undefined },
        { name: "residence_state", label: "UF de Residência", kind: "text", schema: z.string().min(2, "UF obrigatória"), defaultValue: "" },
        { name: "residence_city", label: "Município de Residência", kind: "text", schema: z.string().min(1, "Município obrigatório"), defaultValue: "" },
        { name: "residence_district", label: "Distrito", kind: "text", schema: optionalTextSchema, defaultValue: "" },
        { name: "residence_neighborhood", label: "Bairro", kind: "text", schema: optionalTextSchema, defaultValue: "" },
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
    ],
} satisfies NotificationSectionDefinition;

// -----------------------------------------------------------------------------
// 3. FORMA CLÍNICA
// -----------------------------------------------------------------------------
const clinicalFormSection = {
    id: "clinical_form",
    title: "Forma Clínica",
    description: "Marque Sim em pelo menos uma forma clínica. Casos de TT e CO devem ser encaminhados à referência oftalmológica.",
    columns: 3,
    fields: [
        { name: "clinical_form_tf", label: "TF - Tracoma Inflamatório Folicular", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "clinical_form_ti", label: "TI - Tracoma Inflamatório Intenso", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "clinical_form_ts", label: "TS - Tracoma Cicatricial", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "clinical_form_tt", label: "TT - Triquíase Tracomatosa", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "clinical_form_co", label: "CO - Opacificação de Córnea", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
        { name: "surgery_referral", label: "Encaminhamento para cirurgia", kind: "select", schema: optionalTextSchema, defaultValue: "unknown", options: yesNoUnknownOptions },
    ],
} satisfies NotificationSectionDefinition;

const sections = [
    surveySection,
    caseSection,
    clinicalFormSection,
] as const satisfies readonly NotificationSectionDefinition[];

export const trachomaNotificationDefinition = defineNotificationType({
    id: 138,
    slug: "trachoma",
    label: "Tracoma",
    description: "Boletim de inquérito de Tracoma (CID10 A71.9). Registre uma notificação para cada caso positivo identificado no inquérito escolar ou domiciliar.",
    sections,
    buildFormSchema: (baseSchema) =>
        baseSchema
            .refine(
                (values) =>
                    !(Number(values.positive_count) > Number(values.examined_count)),
                {
                    path: ["positive_count"],
                    message: "Não pode ser maior que o nº de pessoas examinadas",
                    // Sem isto, o Zod só avaliaria a regra com todos os outros campos válidos.
                    when: () => true,
                }
            )
            .refine(
                (values) => clinicalFormFields.some((name) => values[name] === "yes"),
                {
                    path: ["clinical_form_tf"],
                    message: "Marque Sim em pelo menos uma forma clínica",
                    when: () => true,
                }
            ),
});
