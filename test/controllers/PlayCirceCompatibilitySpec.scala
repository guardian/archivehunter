package controllers

import akka.actor.ActorSystem
import akka.stream.Materializer
import com.typesafe.config.ConfigFactory
import io.circe.Json
import io.circe.generic.auto._
import io.circe.syntax._
import org.specs2.mutable.Specification
import play.api.libs.circe.Circe
import play.api.mvc._
import play.api.test._
import play.api.test.Helpers._

import scala.concurrent.Await
import scala.concurrent.duration._

object PlayCirceCompatibilitySpec {
  case class TestDocument(name: String, size: Long)
}

class PlayCirceCompatibilitySpec extends Specification {

  import PlayCirceCompatibilitySpec._

  sequential

  private def withController[T](f: TestController => T): T = {
    implicit val system: ActorSystem = ActorSystem(
      "play-circe-compatibility",
      ConfigFactory.parseString(
        "akka.actor.provider = local"
      ).withFallback(ConfigFactory.load())
    )

    implicit val mat: Materializer = Materializer(system)

    try {
      f(new TestController(stubControllerComponents()))
    } finally {
      Await.result(system.terminate(), 10.seconds)
    }
  }

  private class TestController(cc: ControllerComponents)
      (implicit val mat: Materializer)
      extends AbstractController(cc) with Circe {

    def echo = Action(circe.json(2048)) { request =>
      Ok(request.body)
    }

    def typed = Action(circe.json[TestDocument]) { request =>
      Ok(request.body.asJson)
    }

    def largeBody = Action(circe.json(65536)) { request =>
      Ok(request.body)
    }
  }

  "Play-Circe integration" should {

    "accept and serialize a valid JSON request" in {
      withController { controller =>
        val body = """{"name":"archive","size":123}"""
        val result = call(
          controller.echo,
          FakeRequest(POST, "/test")
            .withTextBody(body)
            .withHeaders(CONTENT_TYPE -> "application/json")
        )(implicitly, controller.mat)

        status(result) mustEqual OK
        contentType(result) must beSome("application/json")
        contentAsString(result)(defaultAwaitTimeout, controller.mat) mustEqual body
      }
    }

    "decode a typed JSON request" in {
      withController { controller =>
        val body = """{"name":"archive","size":123}"""
        val result = call(
          controller.typed,
          FakeRequest(POST, "/test")
            .withTextBody(body)
            .withHeaders(CONTENT_TYPE -> "application/json")
        )(implicitly, controller.mat)

        status(result) mustEqual OK
        contentAsString(result)(defaultAwaitTimeout, controller.mat) mustEqual body
      }
    }

    "reject incompatible typed JSON" in {
      withController { controller =>
        val result = call(
          controller.typed,
          FakeRequest(POST, "/test")
            .withTextBody("""{"name":"archive","size":"invalid"}""")
            .withHeaders(CONTENT_TYPE -> "application/json")
        )(implicitly, controller.mat)

        status(result) mustEqual BAD_REQUEST
      }
    }

    "reject malformed JSON" in {
      withController { controller =>
        val result = call(
          controller.echo,
          FakeRequest(POST, "/test")
            .withTextBody("{")
            .withHeaders(CONTENT_TYPE -> "application/json")
        )(implicitly, controller.mat)

        status(result) mustEqual BAD_REQUEST
      }
    }

    "reject an unsupported content type" in {
      withController { controller =>
        val result = call(
          controller.echo,
          FakeRequest(POST, "/test")
            .withTextBody("{}")
            .withHeaders(CONTENT_TYPE -> "text/plain")
        )(implicitly, controller.mat)

        status(result) mustEqual UNSUPPORTED_MEDIA_TYPE
      }
    }

    "reject a request exceeding the body size limit" in {
      withController { controller =>
        val body = Json.fromString("x" * 3000).noSpaces

        val result = call(
          controller.echo,
          FakeRequest(POST, "/test")
            .withTextBody(body)
            .withHeaders(CONTENT_TYPE -> "application/json")
        )(implicitly, controller.mat)

        status(result) mustEqual REQUEST_ENTITY_TOO_LARGE
      }
    }

    "reject excessive nesting within the body size limit" in {
      withController { controller =>
        val depth = 4097
        val body = ("[" * depth) + "0" + ("]" * depth)

        val result = call(
          controller.largeBody,
          FakeRequest(POST, "/test")
            .withTextBody(body)
            .withHeaders(CONTENT_TYPE -> "application/json")
        )(implicitly, controller.mat)

        status(result) mustEqual BAD_REQUEST
      }
    }
  }
}
