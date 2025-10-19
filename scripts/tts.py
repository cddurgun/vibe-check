#!/usr/bin/env python3
"""
EdgeTTS Text-to-Speech Script
Generates speech audio using Microsoft Edge's TTS service
"""

import asyncio
import sys
import os
import edge_tts

async def text_to_speech(text: str, output_path: str, voice: str = "en-US-AvaNeural"):
    """
    Convert text to speech using EdgeTTS

    Args:
        text: The text to convert to speech
        output_path: Path where the audio file will be saved
        voice: Voice to use (default: en-US-AvaNeural)
    """
    try:
        # Create the communicate object
        communicate = edge_tts.Communicate(text, voice)

        # Save the audio
        await communicate.save(output_path)

        print(f"✅ Audio saved to: {output_path}", file=sys.stderr)
        return True
    except Exception as e:
        print(f"❌ Error generating speech: {e}", file=sys.stderr)
        return False

def main():
    if len(sys.argv) < 3:
        print("Usage: python tts.py <text> <output_path> [voice]", file=sys.stderr)
        print("Example: python tts.py 'Hello world' output.mp3 en-US-AvaNeural", file=sys.stderr)
        sys.exit(1)

    text = sys.argv[1]
    output_path = sys.argv[2]
    voice = sys.argv[3] if len(sys.argv) > 3 else "en-US-AvaNeural"

    # Create output directory if it doesn't exist
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    # Run the async function
    success = asyncio.run(text_to_speech(text, output_path, voice))

    if success:
        print(output_path)  # Print the path to stdout for capture
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()
