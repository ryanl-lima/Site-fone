# TAT1109 Control
Player com equalizador de 5 bandas (Web Audio) para arquivos do celular. Sem dependências no site.

## Estrutura
index.html, style.css, js/ (app = interface, audio = processamento, presets = dados), sw.js, manifest.webmanifest, icons/, tests/

## Publicar no GitHub Pages
1. Crie um repositório e envie o conteúdo desta pasta (index.html na raiz).
2. Settings > Pages > Deploy from a branch > main, /root.
3. Abra o endereço https no Chrome. Menu ⋮ > Instalar app ou Adicionar à tela inicial.
Ao atualizar arquivos, mude o nome do cache (`tat-v2`) em sw.js.

## Testes (Chromium de computador, 360x740, servidor local)
Passou: 6 abas sem rolagem lateral; carregar um WAV, tocar e pausar; 7 perfis selecionáveis; restaurar; diagnóstico; nenhum erro no console.
Acionados sem verificar o resultado: ±10 s, anterior/próxima (1 só arquivo), liga/desliga, tom de teste.
Não testado: efeito sonoro do equalizador por medição ou audição, instalação PWA, modo offline, controles do fone, OPPO e TAT1109 reais.
Rodar: `python3 tests/smoke.py` (requer Playwright).

## Versão 1.1
Corrigido: o volume era aplicado duas vezes. Novo: balanço E/D, tom por lado, teste de canal serial.
Bateria por lado: não implementada, pois não há leitura confirmada para este modelo.

## Limitações
- Não equaliza o Android nem outros apps.
- Bateria e conexão do fone não são acessíveis: o TAT1109 usa A2DP, AVRCP e HFP, e o navegador só oferece Bluetooth BLE.
- Os toques no fone dependem do Android entregar os comandos ao Chrome.
- O Chrome ou a economia de bateria do OPPO podem interromper o áudio em segundo plano.
- A lista de músicas se perde ao fechar o site.
- O limitador reduz picos, mas não garante ausência de distorção.

## Checklist no celular
Tocar uma música; alternar Deep Bass e Normal; apagar a tela; usar os toques do fone; instalar; abrir em modo avião.
