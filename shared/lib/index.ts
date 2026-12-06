import GigaChat from "gigachat";
// import { jsonrepair } from "jsonrepair";

const GIGA_BASE_MODEL = "GigaChat-2-Pro";
const gigaToken = process.env.GIGACHAT_API_TOKEN;

if (!gigaToken) {
	throw new Error("GIGACHAT_API_TOKEN environment variable not found.");
}

export async function addEmojis(message: string): Promise<string[]> {
	try {
		const giga = new GigaChat({
			credentials: gigaToken,
		});

		const models = await giga.getModels();
		const baseModel = models.data.find((m) => m.id === GIGA_BASE_MODEL);

		if(!baseModel) {
			throw new Error(`Model not found: ${GIGA_BASE_MODEL}`);
		}

		const messageWithOleg = message.split(" ").map(w => `${w} Олег`).join(" ");

		console.log("Отправляем запрос в Gigachat: ", messageWithOleg);

		const response = await giga.chat({
			messages: [
				{
					role: "system",
					content: `Ты - эксперт по эмодзи. Твоя задача - добавить эмодзи к сообщению, которое тебе присылают.`,
				},
				{
					role: "user",
					content: messageWithOleg,
				},
			],
			temperature: 0.5,
			n: 1,
		});

		console.log("Ответ от Gigachat: ", response);

		if (response.choices[0].finish_reason !== "stop") {
			console.log("Ошибка при обращении к Gigachat", response);
			return [];
		}

		// const responseMessage = response.choices[0].message.content;
		// if (!responseMessage) return [];

		// try {
		// 	const variants = JSON.parse(jsonrepair(responseMessage));
		// 	console.log("Сообщение в ответе:" + jsonrepair(responseMessage));

		// 	return variants.messages;
		// } catch (e) {
		// 	console.log(
		// 		"Ошибка парсинга ответа от Gigachat: ",
		// 		e,
		// 		"Ответ от Gigachat: " + response + "\n\n",
		// 		"Сообщение в ответе: " + responseMessage + "\n\n",
		// 		"Исправленное сообщение в ответе: " + jsonrepair(responseMessage)
		// 	);
		// 	return [];
		// }

		const variants: string[] = response.choices.map((choice) => choice.message.content || "");
		if(variants.length !== 3) return [];

		return variants;
	} catch (e) {
		console.log("Произошла непредвиденная ошибка", e);
		throw new Error("Произошла непредвиденная ошибка");
	}
}
