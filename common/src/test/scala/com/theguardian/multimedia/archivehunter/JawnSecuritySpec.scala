package com.theguardian.multimedia.archivehunter

import io.circe.parser.parse
import org.specs2.mutable.Specification

class JawnSecuritySpec extends Specification {

  private def nestedArrays(depth: Int): String =
    ("[" * depth) + "0" + ("]" * depth)

  private def nestedObjects(depth: Int): String =
    ("{\"value\":" * depth) + "0" + ("}" * depth)

  "Patched Jawn parser" should {

    "accept normally nested arrays" in {
      parse(nestedArrays(64)).isRight must beTrue
    }

    "accept normally nested objects" in {
      parse(nestedObjects(64)).isRight must beTrue
    }

    "reject arrays exceeding the default nesting limit" in {
      parse(nestedArrays(4097)).isLeft must beTrue
    }

    "reject objects exceeding the default nesting limit" in {
      parse(nestedObjects(4097)).isLeft must beTrue
    }

    "remain usable after rejecting excessive nesting" in {
      val rejected = parse(nestedArrays(4097))
      val normal = parse("""{"status":"ok"}""")

      (rejected.isLeft && normal.isRight) must beTrue
    }
  }
}
