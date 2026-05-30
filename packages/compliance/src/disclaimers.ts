/** Non-diagnosis disclaimer shown before / during AI consultation */
export const CONSULT_DISCLAIMER_ZH =
	"本服务仅提供健康信息参考，不能替代专业医疗诊断、治疗或紧急救助。如有不适请及时就医。";

export const CONSULT_DISCLAIMER_EN =
	"This service provides general health information only and is not a substitute for professional medical diagnosis, treatment, or emergency care.";

export function getConsultDisclaimer(region: "CN" | "GLOBAL"): string {
	return region === "CN" ? CONSULT_DISCLAIMER_ZH : CONSULT_DISCLAIMER_EN;
}
