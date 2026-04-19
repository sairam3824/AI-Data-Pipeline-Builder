class ExecutionLogger:
    def __init__(self) -> None:
        self.messages: list[str] = []

    def info(self, message: str) -> None:
        self.messages.append(message)

    def extend(self, messages: list[str]) -> None:
        self.messages.extend(messages)
