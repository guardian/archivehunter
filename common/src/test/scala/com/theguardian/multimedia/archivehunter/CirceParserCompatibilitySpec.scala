package com.theguardian.multimedia.archivehunter

import io.circe.Json
import io.circe.parser.{parse, decode}
import org.specs2.mutable.Specification

class CirceParserCompatibilitySpec extends Specification {

  "Circe JSON parsing" should {

    "parse a normal JSON object" in {
      parse("""{"name":"archive","enabled":true}""") must beRight(
        Json.obj(
          "name" -> Json.fromString("archive"),
          "enabled" -> Json.fromBoolean(true)
        )
      )
    }

    "parse nested JSON objects and arrays" in {
      parse("""{"items":[{"id":1},{"id":2}]}""").isRight must beTrue
    }

    "preserve large integer values" in {
      decode[Long]("9223372036854775807") must beRight(Long.MaxValue)
    }

    "preserve Unicode text" in {
      decode[String]("\"caf\u00e9\"") must beRight("café")
    }

    "reject malformed JSON" in {
      parse("""{"name":""").isLeft must beTrue
    }

    "reject trailing invalid content" in {
      parse("""{"name":"archive"} invalid""").isLeft must beTrue
    }

    "parse moderately nested JSON" in {
      val depth = 64
      val json = ("[" * depth) + "0" + ("]" * depth)

      parse(json).isRight must beTrue
    }
  }
}
